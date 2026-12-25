// Işık pişirici: 3 ışık grubu, üçgen BVH. gcc -O3 -march=native -ffast-math -fopenmp
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef struct{float x,y,z;}V;
static inline V sub(V a,V b){return(V){a.x-b.x,a.y-b.y,a.z-b.z};}static inline V add(V a,V b){return(V){a.x+b.x,a.y+b.y,a.z+b.z};}static inline V mul(V a,float s){return(V){a.x*s,a.y*s,a.z*s};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V cross(V a,V b){return(V){a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}static inline V nrm(V a){return mul(a,1/sqrtf(dot(a,a)+1e-20f));}
typedef struct{V a,e1,e2,n;float alb;int set;}T;typedef struct{V lo,hi;int l,r,s,c;}N;
T*t;int nt;N*nd;int nn=0;V*cen;int*ix;
static int cmpax;static int cmp(const void*a,const void*b){float x=((float*)&cen[*(int*)a])[cmpax],y=((float*)&cen[*(int*)b])[cmpax];return(x>y)-(x<y);}
int build(int s,int e){int id=nn++;V lo={1e9,1e9,1e9},hi={-1e9,-1e9,-1e9},cl=lo,ch=hi;for(int i=s;i<e;i++){T*q=&t[ix[i]];V p[3]={q->a,add(q->a,q->e1),add(q->a,q->e2)};for(int k=0;k<3;k++){lo.x=fminf(lo.x,p[k].x);lo.y=fminf(lo.y,p[k].y);lo.z=fminf(lo.z,p[k].z);hi.x=fmaxf(hi.x,p[k].x);hi.y=fmaxf(hi.y,p[k].y);hi.z=fmaxf(hi.z,p[k].z);}V c=cen[ix[i]];cl.x=fminf(cl.x,c.x);cl.y=fminf(cl.y,c.y);cl.z=fminf(cl.z,c.z);ch.x=fmaxf(ch.x,c.x);ch.y=fmaxf(ch.y,c.y);ch.z=fmaxf(ch.z,c.z);}
 nd[id].lo=lo;nd[id].hi=hi;if(e-s<=4){nd[id].s=s;nd[id].c=e-s;nd[id].l=-1;return id;}V d=sub(ch,cl);cmpax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);qsort(ix+s,e-s,sizeof(int),cmp);int m=(s+e)/2;nd[id].c=0;int l=build(s,m),r=build(m,e);nd[id].l=l;nd[id].r=r;return id;}
static inline int hit(V o,V d,float mx,int set,float*th,int any){V iv={1/d.x,1/d.y,1/d.z};int st[64],sp=0,best=-1;float tb=mx;st[sp++]=0;while(sp){N*n=&nd[st[--sp]];float a=(n->lo.x-o.x)*iv.x,b=(n->hi.x-o.x)*iv.x,t0=fminf(a,b),t1=fmaxf(a,b);a=(n->lo.y-o.y)*iv.y;b=(n->hi.y-o.y)*iv.y;t0=fmaxf(t0,fminf(a,b));t1=fminf(t1,fmaxf(a,b));a=(n->lo.z-o.z)*iv.z;b=(n->hi.z-o.z)*iv.z;t0=fmaxf(t0,fminf(a,b));t1=fminf(t1,fmaxf(a,b));if(t1<fmaxf(t0,0)||t0>tb)continue;
 if(n->l<0){for(int i=n->s;i<n->s+n->c;i++){T*q=&t[ix[i]];if(q->set&&q->set!=set)continue;V p=cross(d,q->e2);float det=dot(q->e1,p);if(fabsf(det)<1e-12f)continue;float id=1/det;V s=sub(o,q->a);float u=dot(s,p)*id;if(u<0||u>1)continue;V r=cross(s,q->e1);float v=dot(d,r)*id;if(v<0||u+v>1)continue;float h=dot(q->e2,r)*id;if(h>1e-4f&&h<tb){tb=h;best=ix[i];if(any)return best;}}}else{st[sp++]=n->l;st[sp++]=n->r;}}
 *th=tb;return best;}
typedef struct{int ty,g;V p,u,v;float I,r;}L;// 0 küre 1 dikdörtgen(p merkez,u,v yarı eksen)
static inline float rnd(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s)*2.3283064e-10f;}
L li[64];int nl;
static inline V hemi(V n,unsigned*s){float a=6.2831853f*rnd(s),r2=rnd(s),r=sqrtf(r2);V u=nrm(fabsf(n.x)>.5f?(V){-n.y,n.x,0}:(V){0,-n.z,n.y}),v=cross(n,u);return nrm(add(add(mul(u,r*cosf(a)),mul(v,r*sinf(a))),mul(n,sqrtf(1-r2))));}
static inline void nee(V o,V n,int set,float th,float*out,unsigned*s){float w[64],tot[3]={0,0,0};for(int i=0;i<nl;i++){L*l=&li[i];w[i]=0;V d=sub(l->p,o);float r2=dot(d,d);if(r2>4000)continue;if(l->ty==0&&dot(d,n)<=0)continue;w[i]=l->I*(l->ty?4*sqrtf(dot(cross(l->u,l->v),cross(l->u,l->v))):1)/(r2+.15f);tot[l->g]+=w[i];}
 for(int g=0;g<3;g++){if(tot[g]*th<2e-6f)continue;float u=rnd(s)*tot[g];int i,b=-1;for(i=0;i<nl;i++)if(li[i].g==g&&w[i]>0){b=i;u-=w[i];if(u<=0)break;}if(b<0)continue;L*l=&li[b];float ip=tot[g]/w[b];V q;float k;if(l->ty==0){V j={rnd(s)*2-1,rnd(s)*2-1,rnd(s)*2-1};q=add(l->p,mul(nrm(j),l->r));}else q=add(l->p,add(mul(l->u,rnd(s)*2-1),mul(l->v,rnd(s)*2-1)));
 V d=sub(q,o);float r2=dot(d,d),r=sqrtf(r2);d=mul(d,1/r);float c=dot(n,d);if(c<=0)continue;if(l->ty==0)k=1;else{V a=cross(l->u,l->v);k=fabsf(dot(a,d))*4;}
 float e=l->I*c*k/(r2+.01f)*th*ip;if(e<1e-6f)continue;if(e>60*th)e=60*th;float h;if(hit(o,d,r-.03f-(l->ty==0?l->r:0),set,&h,1)<0)out[g]+=e;}}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int spp=atoi(v[3]),np;fread(&nt,4,1,f);t=malloc(sizeof(T)*nt);cen=malloc(sizeof(V)*nt);ix=malloc(4*nt);nd=malloc(sizeof(N)*(2*nt+2));for(int i=0;i<nt;i++){float b[11];fread(b,4,11,f);V a={b[0],b[1],b[2]},p={b[3],b[4],b[5]},q={b[6],b[7],b[8]};t[i].a=a;t[i].e1=sub(p,a);t[i].e2=sub(q,a);t[i].n=nrm(cross(t[i].e1,t[i].e2));t[i].alb=b[9];t[i].set=(int)b[10];cen[i]=mul(add(a,add(p,q)),.3333f);ix[i]=i;}
 fread(&nl,4,1,f);for(int i=0;i<nl;i++){float b[13];fread(b,4,13,f);li[i]=(L){(int)b[0],(int)b[1],{b[2],b[3],b[4]},{b[5],b[6],b[7]},{b[8],b[9],b[10]},b[11],b[12]};}
 fread(&np,4,1,f);float*P=malloc(28L*np);fread(P,28,np,f);fclose(f);build(0,nt);float*O=calloc(np,12);fprintf(stderr,"ucgen %d isik %d nokta %d\n",nt,nl,np);
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<np;i++){float*q=P+7L*i;V o0={q[0],q[1],q[2]},n0={q[3],q[4],q[5]};int set=(int)q[6];unsigned s=(i*2654435761u)^0x9e3779b9u;if(!s)s=1;for(int k=0;k<4;k++)rnd(&s);float out[3]={0,0,0};o0=add(o0,mul(n0,.006f));
  for(int k=0;k<spp;k++){V o=o0,n=n0;float th=1;for(int b=0;b<4;b++){nee(o,n,set,th,out,&s);V d=hemi(n,&s);float h;int j=hit(o,d,30,set,&h,0);if(j<0)break;V m=t[j].n;if(dot(m,d)>0)m=mul(m,-1);th*=t[j].alb;o=add(add(o,mul(d,h)),mul(m,.004f));n=m;}}
  for(int g=0;g<3;g++)O[3*i+g]=out[g]/spp;}
 f=fopen(v[2],"wb");fwrite(O,12,np,f);fclose(f);}
