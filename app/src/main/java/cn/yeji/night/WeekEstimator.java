package cn.yeji.night;

import java.time.*;
import java.util.*;

/** Streaming widget calculation. Keep parity with assets/engine.js via tests/parity.js.
 * The last event must come from the device. A background job is not a phone interaction. */
final class WeekEstimator {
    static final long M=60000, H=60*M;
    static final int IDLE=0, SLEEP=1, REVIEW=2;
    static final class Period {
        long a,b,originalA,originalB;
        int kind,block;
        boolean dark,strong;
        Period(long a,long b,int kind){
            this.a=originalA=a;this.b=originalB=b;this.kind=kind;
        }
        boolean overlaps(Period r){
            return (a<r.b && r.a<b) || (originalA<r.b && r.a<originalB);
        }
    }
    final ZoneId zone;
    final LocalTime from,to;
    final long min,now;
    final List<Period> edits=new ArrayList<>(), gaps=new ArrayList<>();
    final int[] minutes={-1,-1,-1,-1,-1,-1,-1};
    final LocalDate today;
    int pending,block;
    Period main;
    long off=-1,last=-1;
    boolean locked,screenOff;
    WeekEstimator(long now,ZoneId zone,String from,String to,int min){
        this.zone=zone;this.now=now;this.min=min*M;
        this.from=LocalTime.parse(from);this.to=LocalTime.parse(to);today=date(now);
    }
    LocalDate date(long t){return Instant.ofEpochMilli(t).atZone(zone).toLocalDate();}
    long epoch(LocalDate day,LocalTime time){return day.atTime(time).atZone(zone).toInstant().toEpochMilli();}
    long typical(long a,long b){
        long sum=0; LocalDate day=date(a);
        for(int i=-1;i<=1;i++){
            long start=epoch(day.plusDays(i),from);
            long end=epoch(day.plusDays(i+(to.isBefore(from)?1:0)),to);
            sum+=Math.max(0,Math.min(end,b)-Math.max(start,a));
        }
        return sum;
    }
    String dayMode="ask";
    LocalTime workFrom,workTo;
    void daytime(String mode,String start,String end){
        dayMode=mode;
        workFrom=LocalTime.parse(start);
        workTo=LocalTime.parse(end);
    }
    boolean atWork(Period p){
        if(!"work".equals(dayMode) || workFrom.equals(workTo))return false;
        LocalDate day=date(p.a);
        for(int i=-1;i<=0;i++){
            if(p.a>=epoch(day.plusDays(i),workFrom) &&
                p.b<=epoch(day.plusDays(i+(workTo.isBefore(workFrom)?1:0)),workTo))return true;
        }
        return false;
    }
    boolean covered(Period r){
        for(Period e:edits)if(e.overlaps(r))return true;
        return false;
    }
    void event(long t,int k){
        if(t>now)return;
        if(k==26||k==27){block++;last=off=-1;locked=screenOff=false;return;}
        if(k==16||k==17){
            if(last>=0 && off<0)off=t;
            if(k==16)screenOff=true;else locked=true;
            return;
        }
        if(k==15){screenOff=false;return;}
        if(k==7||k==8||k==18){locked=screenOff=false;}
        else if(k!=1||locked||screenOff)return;
        Period prev=gaps.isEmpty()?null:gaps.get(gaps.size()-1);
        if(prev!=null && prev.block==block && k!=1 && t-prev.b<=30000)prev.strong=true;
        if(last>=0){
            long a=off>=0 && off-last<=8*M?off:last;
            long span=t-a;
            if(span>=min&&span<=18*H){
                Period next=new Period(a,t,REVIEW);
                next.block=block; next.dark=off>=0 && off-last<=15*M;next.strong=k!=1;
                if(prev!=null && next.dark && prev.block==block && a-prev.b<=5*M && t-prev.a<=16*H
                  && !atWork(prev) && !atWork(next) && !covered(prev) && !covered(next) &&
                  (typical(prev.a,t)>=(t-prev.a)*0.4 || Math.max(prev.b-prev.a,span)>=3*H)){
                    prev.b=t;prev.strong=next.strong;
                }else gaps.add(next);
            }
        }
        last=t;off=-1;
    }
    void add(Period p){
        int day=6+(int)(date(p.b).toEpochDay()-today.toEpochDay());
        if(day<0||day>6)return;
        if(day==6 && p.kind==REVIEW)pending++;
        if(p.kind!=SLEEP)return;
        minutes[day]=Math.max(0,minutes[day])+(int)Math.round((p.b-p.a)/(double)M);
        if(day==6 && (main==null||p.b-p.a>main.b-main.a||
          (p.b-p.a==main.b-main.a && p.b>main.b)))main=p;
    }
    void finish(){
        for(Period p:gaps){
            if(covered(p))continue;
            long duration=p.b-p.a;
            long usual=typical(p.a,p.b);
            if(atWork(p))p.kind=IDLE;
            else if(duration<=13*H && p.strong && p.dark &&
                    ((duration>=3*H && usual>=duration/2.0) || ("nap".equals(dayMode) && usual==0)))p.kind=SLEEP;
            add(p);
        }
        for(Period p:edits)add(p);
    }
}
