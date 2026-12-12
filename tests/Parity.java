package cn.yeji.night;
import java.io.*;
import java.time.ZoneId;
import java.util.*;
public class Parity {
 public static void main(String[] args)throws Exception{
   BufferedReader input=new BufferedReader(new InputStreamReader(System.in));
   String line;
   while((line=input.readLine())!=null){
     StringTokenizer tokens=new StringTokenizer(line);
     WeekEstimator w=new WeekEstimator(Long.parseLong(tokens.nextToken()),ZoneId.of(tokens.nextToken()),
          tokens.nextToken(),tokens.nextToken(),Integer.parseInt(tokens.nextToken()));
     w.daytime(tokens.nextToken(),tokens.nextToken(),tokens.nextToken());
     int count=Integer.parseInt(tokens.nextToken());
     for(int i=0;i<count;i++){
       WeekEstimator.Period p=new WeekEstimator.Period(Long.parseLong(tokens.nextToken()),Long.parseLong(tokens.nextToken()),Integer.parseInt(tokens.nextToken()));
       p.originalA=Long.parseLong(tokens.nextToken());p.originalB=Long.parseLong(tokens.nextToken());w.edits.add(p);
     }
     while(tokens.hasMoreTokens())w.event(Long.parseLong(tokens.nextToken()),Integer.parseInt(tokens.nextToken()));
     w.finish();
     System.out.println(Arrays.toString(w.minutes)+"|"+w.pending+"|"+(w.main==null?"-":w.main.a+","+w.main.b));
   }
 }
}
