package cn.yeji.night;

import java.util.Arrays;
import java.util.BitSet;

/** v3 format. UTC epoch hour, then sorted big-endian 12-bit second + 4-bit kind index.
 * Index order is part of the file format and preserves event ordering within each second. */
final class Hour {
    private static final int[] TYPES={1,7,8,15,16,17,18,26,27};
    static final long MS=3600000L;
    private final BitSet bits=new BitSet();
    interface Sink { void event(long time,int kind) throws java.io.IOException; }
    static int key(long time,int kind){
        int index=Arrays.binarySearch(TYPES,kind);
        if(index<0 || time<0 || time%1000!=0)throw new IllegalArgumentException();
        return ((int)(time%MS/1000)<<4)|index;
    }
    void add(long time,int kind){bits.set(key(time,kind));}
    private static int code(byte[] bytes,int pos){
        int x=((bytes[pos]&255)<<8)|(bytes[pos+1]&255);
        if((x>>>4)>=3600 || (x&15)>=TYPES.length)throw new IllegalStateException("Invalid event");
        return x;
    }
    static void read(long h,byte[] bytes,long until,Sink sink) throws java.io.IOException {
        if(bytes.length%2!=0)throw new IllegalStateException("Invalid hour");
        for(int i=0;i<bytes.length;i+=2){
            int x=code(bytes,i);
            long t=h*MS+(x>>>4)*1000L;
            if(t>until)break;
            sink.event(t,TYPES[x&15]);
        }
    }
    void merge(byte[] bytes){
        if(bytes.length%2!=0)throw new IllegalStateException("Invalid hour");
        for(int i=0;i<bytes.length;i+=2)bits.set(code(bytes,i));
    }
    void trim(long floor){
        bits.clear(0,(int)((floor%MS+999)/1000)<<4);
    }
    byte[] pack(){
        byte[] out=new byte[2*bits.cardinality()];
        int p=0;
        for(int x=bits.nextSetBit(0);x>=0;x=bits.nextSetBit(x+1)){
            out[p++]=(byte)(x>>>8);out[p++]=(byte)x;
        }
        return out;
    }
}
