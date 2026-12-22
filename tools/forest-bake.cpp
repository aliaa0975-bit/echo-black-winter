// Orthographic alpha-tested atlas baker. Input arrays are local-space
// positions, glTF UVs and indexed triangle lists from the CC0 source files.
// Depth sorting is shared between the skeleton and needles of each tree.
#include <algorithm>
#include <cstdint>
#include <cmath>
#include <cstdio>
#include <vector>
using namespace std;
struct RGBA{uint8_t r,g,b,a;};
struct P{float x,y,z;};
struct UV{float s,t;};
vector<float> depth;
vector<RGBA> pixels;
int width,height;
extern "C" void start(int w,int h){
 width=w;height=h;pixels.assign(w*h,{});depth.assign(w*h,-1e6f);
}
extern "C" void draw(const P* pos,const UV* uv,const uint32_t* triangles,int count,
 const RGBA* tex,int size,const float *basis,float exposure,float edgeLight){
 auto transform=[&](int i){
  const auto v=pos[i];
  auto row=[&](int m){return v.x*basis[m]+v.y*basis[m+1]+v.z*basis[m+2]+basis[m+3];};
  return P{row(0),row(4),row(8)};
 };
 for(int i=0;i<count;i++){
  auto t=triangles+3*i;
  P a=transform(t[0]),b=transform(t[1]),c=transform(t[2]);
  float bx=b.x-a.x,cx=c.x-a.x,by=b.y-a.y,cy=c.y-a.y,det=bx*cy-by*cx;
  if(fabs(det)<1e-6f)continue;
  int x0=max(0,(int)floor(min({a.x,b.x,c.x}))),x1=min(width-1,(int)ceil(max({a.x,b.x,c.x})));
  int y0=max(0,(int)floor(min({a.y,b.y,c.y}))),y1=min(height-1,(int)ceil(max({a.y,b.y,c.y})));
  const UV u=uv[t[0]],v=uv[t[1]],w=uv[t[2]];
  float inv=1/det;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
   float dx=x+.5f-a.x,dy=y+.5f-a.y;
   float l=(dx*cy-dy*cx)*inv,m=(dy*bx-dx*by)*inv;
   if(l<0||m<0||l+m>1)continue;
   float h=1-l-m;
   int at=y*width+x;
   float z=a.z*h+b.z*l+c.z*m;
   if(depth[at]>=z)continue;
   int S=(int)floor((u.s*h+v.s*l+w.s*m)*size)&(size-1);
   int T=(int)floor((u.t*h+v.t*l+w.t*m)*size)&(size-1);
   RGBA q=tex[T*size+S];
   if(q.a<113)continue;
   float brightness=exposure*(1.+edgeLight*z);
   auto f=[&](int x){return uint8_t(clamp(x*brightness,0.f,255.f));};
   depth[at]=z;pixels[at]={f(q.r),f(q.g),f(q.b),255};
  }
 }
}
// MSAA resolve in premultiplied space. Bleed colour into transparent
// borders before WebP conversion so distant mipmaps stay green.
extern "C" void save(const char* file,int rate){
 int w=width/rate,h=height/rate;
 vector<RGBA> small(w*h);
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
  int r=0,g=0,b=0,n=0;
  for(int j=0;j<rate;j++)for(int i=0;i<rate;i++){
   auto v=pixels[(y*rate+j)*width+x*rate+i];
   if(!v.a)continue;
   r+=v.r;g+=v.g;b+=v.b;n++;
  }
  if(n)small[y*w+x]={uint8_t(r/n),uint8_t(g/n),uint8_t(b/n),uint8_t(min(255,int(301.*n/rate/rate)))};
 }
 for(int pass=0;pass<6;pass++){
  auto src=small;
  for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++){
   int k=y*w+x;
   const auto p=src[k];
   if(p.r||p.g||p.b)continue;
   int r=0,g=0,b=0,n=0;
   for(int j:{-1,1,w,-w}){
    auto s=src[k+j];if(!s.r&&!s.g&&!s.b)continue;
    r+=s.r;g+=s.g;b+=s.b;n++;
   }
   if(n)small[k]={uint8_t(r/n),uint8_t(g/n),uint8_t(b/n),0};
  }
 }
 FILE* f=fopen(file,"wb");
 if(!f)return;
 fwrite(small.data(),sizeof(RGBA),w*h,f);
 fclose(f);
}
