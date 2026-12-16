// A closed curve and its moving frame define each bundle. The renderer projects
// fine, translucent threads into an additive light buffer, including on devices
// without WebGL. It redraws only when the form or the viewpoint changes.
class Loom {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.angle = 0;
    this.tilt = 0;
    this.frame = 0;
    this.resize = new ResizeObserver(() => this.schedule());
    this.resize.observe(canvas);
  }

  select(index) {
    this.index = index;
    this.angle = this.tilt = 0;
    this.model = this.build(index);
    this.schedule();
  }

  build(index) {
    const {sin, cos, PI, sqrt, hypot, pow, max} = Math;
    const turn = PI * 2;
    const unit = ([x,y,z]) => {
      const l = hypot(x,y,z) || 1;
      return [x/l,y/l,z/l];
    };
    const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const path = t => {
      switch (index) {
        case 0: return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.42*sin(3*t)];
        case 1: return [2.28*cos(t),2.28*sin(t),1.22*sin(2*t)];
        case 2: return [2.86*cos(t),1.72*sin(2*t),1.42*sin(t)];
        case 3: return [(2+.79*cos(5*t))*cos(2*t),(2+.79*cos(5*t))*sin(2*t),1.27*sin(5*t)];
      }
    };
    const steps = 450, count = 294;
    const frames = Array.from({length:steps+1}, (_,i) => {
      const t = i*turn/steps, p = path(t), q = path(t+.0001);
      const tangent = unit(q.map((v,k) => v-p[k]));
      const a = unit(cross(tangent, [0,0,1]));
      const b = cross(a,tangent);
      const twist = [t+.55*sin(3*t), 3*t, 2*t+sin(t), 2*t][index];
      const width = [.88+.14*sin(3*t+.6),1.35,1.08+.22*cos(2*t),.6+.1*cos(5*t)][index];
      const depth = [.58,.50,.55,.42][index];
      const u = a.map((v,k) => width*(v*cos(twist)+b[k]*sin(twist)));
      const v = b.map((val,k) => depth*(val*cos(twist)-a[k]*sin(twist)));
      return {t,p,u,v};
    });
    let seed = 15571;
    const random = () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296;
    let radiusSquared = 0;
    const points = new Float32Array(count*(steps+1)*6);
    let offset = 0;
    for (let j=0; j<count; j++) {
      const f = j/count, theta = turn*f;
      const phase = random()*turn;
      const fine = random();
      const stray = j%13===0;
      const radius = stray ? 1+.17*random() : .975+.05*random();
      const strand = (.16+pow(fine,2.6)*1.6) * (stray ? .4 : 1);
      const drift = (stray ? .096 : .012) * (random()+.24);
      const temp = .5+.5*cos(theta*2-.5);
      const line = .48 + .48*pow(.5+.5*cos(theta*9),2.6);
      for (const {t,p,u,v} of frames) {
        const a = theta+.18*sin(4*t+theta*2)+drift*sin(5*t+phase);
        const m = radius*cos(a), n = radius*sin(a);
        points[offset++] = p[0]+u[0]*m+v[0]*n;
        points[offset++] = p[1]+u[1]*m+v[1]*n;
        points[offset++] = p[2]+u[2]*m+v[2]*n;
        radiusSquared = max(radiusSquared,points[offset-1]**2+points[offset-2]**2+points[offset-3]**2);
        const light = .12+.86*pow(.5+.5*cos(3*t+theta*.28+.85),2) +
          .55*pow(.5+.5*cos(7*t+theta*1.1-.6),5);
        const band = .5+.5*sin(t*3+theta*.86+1.6);
        const shine = pow(max(0,cos(5*t+.8*sin(theta*2))),16);
        const energy = strand*line*(light+shine*.62)*(1 + .14*sin(47*t+phase));
        const warm = Math.min(1,band*.74+temp*.42);
        points[offset++] = energy*(.26+warm*.97);
        points[offset++] = energy*(.31+.33*warm+.10*shine);
        points[offset++] = energy*(.68-.45*warm+.14*shine);
      }
    }
    return {points,steps,count,diameter:2.08*sqrt(radiusSquared)};
  }

  rotate(delta, tilt = 0, preview = false) {
    this.angle += delta;
    this.tilt = Math.min(1.55,Math.max(-1.55,this.tilt+tilt));
    this.schedule(preview);
  }

  schedule(preview = false) {
    this.fast = preview;
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.model) this.draw(this.fast);
    });
  }

  draw(preview) {
    const {canvas,context,index,model:{points,steps,count}} = this;
    const {min,max,sin,cos,abs,round,exp} = Math;
    const size = min(preview ? 610 : 1536,round(canvas.clientWidth * min(2,devicePixelRatio*1.5)));
    if (!size) return;
    if (size!==canvas.width || !this.buffer) {
      canvas.width = canvas.height = size;
      this.buffer = new Float32Array(size*size*3);
      this.output = context.createImageData(size,size);
    } else this.buffer.fill(0);
    const rgb = this.buffer;
    const pitch = [.42,.59,.22,.21][index] + this.tilt;
    const yaw = [-.33,.16,-.18,.27][index] + this.angle;
    const roll = [-.51,.19,-.58,-.38][index];
    const c = cos(yaw), s = sin(yaw), a = cos(pitch), b = sin(pitch);
    const u = cos(roll), v = sin(roll);
    const scale = size / this.model.diameter;
    const interval = preview ? 3 : 1;
    const exposure = (size/965)*interval*.94;
    const x0=size*.5, y0=size*.5;
    for(let j=0;j<count;j+=interval) {
      let x1, y1;
      let pos = j*(steps+1)*6;
      for(let i=0;i<=steps;i++,pos+=6) {
        const x=points[pos], y=points[pos+1], z=points[pos+2];
        const rx=c*x+s*z, rz=c*z-s*x;
        const ry=a*y-b*rz, depth=b*y+a*rz;
        const k=scale*(1+.024*depth);
        const x2=x0+k*(rx*u-ry*v), y2=y0+k*(rx*v+ry*u);
        if (i) {
          const dx=x2-x1, dy=y2-y1;
          const d=max(abs(dx),abs(dy));
          const samples=1+Math.floor(d*1.15);
          const light=exposure*min(1.15,d/samples)*(.12+.88*min(1,max(0,(depth+3)*.21))**1.45);
          const red=light*points[pos+3], green=light*points[pos+4], blue=light*points[pos+5];
          for(let t=0;t<samples;t++) {
            const px=x1+dx*t/samples, py=y1+dy*t/samples;
            const ix=px|0, iy=py|0;
            if (ix<0 || iy<0 || ix>=size-1 || iy>=size-1) continue;
            const fx=px-ix, fy=py-iy;
            const w0=(1-fx)*(1-fy), w1=fx*(1-fy), w2=(1-fx)*fy, w3=fx*fy;
            let l=3*(ix+iy*size);
            rgb[l]+=w0*red; rgb[l+1]+=w0*green; rgb[l+2]+=w0*blue;
            rgb[l+3]+=w1*red; rgb[l+4]+=w1*green; rgb[l+5]+=w1*blue;
            l+=3*size;
            rgb[l]+=w2*red; rgb[l+1]+=w2*green; rgb[l+2]+=w2*blue;
            rgb[l+3]+=w3*red; rgb[l+4]+=w3*green; rgb[l+5]+=w3*blue;
          }
        }
        x1=x2; y1=y2;
      }
    }
    const pixels = this.output.data;
    const curve = new Uint8ClampedArray(3072);
    for(let i=0;i<curve.length;i++) curve[i]=255*(1-exp(-i/227));
    for(let i=0,l=0;i<rgb.length;i+=3,l+=4) {
      const r=curve[min(3071,rgb[i]*512|0)];
      const g=curve[min(3071,rgb[i+1]*512|0)];
      const b=curve[min(3071,rgb[i+2]*512|0)];
      const alpha=max(r,g,b);
      pixels[l+3]=alpha;
      if (alpha===0) continue;
      pixels[l]=255*r/alpha;
      pixels[l+1]=255*g/alpha;
      pixels[l+2]=255*b/alpha;
    }
    context.putImageData(this.output,0,0);
  }
}
