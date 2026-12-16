(() => {
  const face = document.querySelector(".face");
  const portrait = face.querySelector(".scan");
  const aperture = portrait.querySelector("#aperture");
  const looks = face.querySelectorAll("[data-look]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 760px)");
  const tabs = [...document.querySelectorAll('[role="tab"]')];

  // SVG coordinates stay in the original portrait's pixel space at any scale.
  let frame;
  function resetLens() {
    cancelAnimationFrame(frame);
    face.classList.remove("lens");
  }
  face.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || reduce.matches || face.dataset.style !== "raster") return;
    if (event.target.closest(".switch")) return resetLens();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const matrix = portrait.getScreenCTM();
      if (!matrix) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      aperture.setAttribute("cx", point.x);
      aperture.setAttribute("cy", point.y);
      face.classList.add("lens");
    });
  });
  face.addEventListener("pointerleave", resetLens);
  reduce.addEventListener("change", resetLens);
  for (const button of looks) {
    button.addEventListener("click", () => {
      resetLens();
      face.dataset.style = button.dataset.look;
      for (const choice of looks) choice.setAttribute("aria-pressed", String(choice === button));
    });
  }

  function orientation() {
    document.querySelector('[role="tablist"]').setAttribute("aria-orientation", narrow.matches ? "vertical" : "horizontal");
  }
  orientation();
  narrow.addEventListener("change", orientation);

  function choose(tab, focus = false) {
    for (const choice of tabs) {
      const selected = choice === tab;
      choice.setAttribute("aria-selected", String(selected));
      choice.tabIndex = selected ? 0 : -1;
      document.getElementById(choice.getAttribute("aria-controls")).hidden = !selected;
    }
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => choose(tab));
    tab.addEventListener("keydown", event => {
      const previous = narrow.matches ? "ArrowUp" : "ArrowLeft";
      const next = narrow.matches ? "ArrowDown" : "ArrowRight";
      const keys = { [previous]: index - 1, [next]: index + 1, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      choose(tabs[(keys[event.key] + tabs.length) % tabs.length], true);
    });
  });

  for (const panel of document.querySelectorAll(".panel")) {
    const trigger = panel.querySelector(".explore");
    const report = panel.querySelector(".report");
    const close = report.querySelector(".collapse");
    const toggle = open => {
      report.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      trigger.firstChild.textContent = open ? "Bericht schließen " : "Projekt lesen ";
      if (open) {
        report.tabIndex = -1;
        report.focus({ preventScroll: true });
        report.scrollIntoView({ block: "start" });
      } else {
        trigger.focus({ preventScroll: true });
        trigger.scrollIntoView({ block: "nearest" });
      }
    };
    trigger.addEventListener("click", event => {
      event.preventDefault();
      toggle(report.hidden);
    });
    close.addEventListener("click", () => toggle(false));
  }

  // Group points of equal brightness into a single path to keep the DOM small.
  const svgNS = "http://www.w3.org/2000/svg";
  function path(svg, d, fill, opacity, stroke = "none", weight = 1) {
    const element = document.createElementNS(svgNS, "path");
    for (const [key, value] of Object.entries({d, fill, opacity, stroke, "stroke-width": weight})) {
      element.setAttribute(key, value);
    }
    svg.append(element);
    return element;
  }
  const round = n => Math.round(n * 10) / 10;
  const dot = (x, y, w) => `M${round(x - w/2)} ${round(y - w/2)}h${w}v${w}h-${w}Z`;
  const mint = "#78f5ce";
  const blue = "#51b9ea";
  const sky = "#b9ffef";

  function grain() {
    let seed = 59;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const field = face.querySelector(".particles");
    const layers = ["", "", "", ""];
    for (let x = 56; x < 1160; x += 16) {
      for (let y = 110; y < 1120; y += 16) {
        const radius = Math.hypot((x-580)/280, (y-550)/394);
        const drift = Math.abs(radius - 1.06);
        const density = Math.max(0, 1 - drift * 1.22) * (x > 600 ? .88 : .43);
        if (radius < .97 || random() > density || y > 960 && random() < .72) continue;
        const level = Math.min(3, Math.floor(random() ** 2.5 * 4));
        layers[level] += dot(x, y, [2,3,4,6][level]);
      }
    }
    layers.forEach((d,i) => path(field, d, i === 2 ? blue : mint, [.24,.32,.49,.63][i]));
  }

  function flow(svg) {
    for (let i=0; i<49; i++) {
      const f = i / 48;
      const y = 79 + f*262;
      const mid = 210 + 55 * Math.cos(f * Math.PI * 2);
      const d = `M44 ${round(y)} C156 ${round(y)} 203 ${round(340-f*260)} 320 ${round(mid)}
        S491 ${round(405-y)} 596 ${round(338-f*256)}`;
      const line = path(svg,d,"none", .46 + .44*Math.cos(f*8)**2, i < 17 ? blue : mint, 1.2);
      if (i%6 === 0) {
        const p = line.getPointAtLength(line.getTotalLength() * (.13 + (i*37%75)/100));
        path(svg, dot(p.x,p.y,5.5),sky,1);
      }
    }
  }

  function layers(svg) {
    const project = (x,y,z) => [320+(x-y)*14.4, 223+(x+y)*6.45-z*63];
    for (let z=-1; z<=2; z++) {
      let plane="", grid="", points="";
      for (const [i,j] of [[-7,-7],[7,-7],[7,7],[-7,7]]) {
        const [x,y] = project(i,j,z);
        plane += (plane ? "L":"M") + x + " " + y;
      }
      path(svg,plane+"Z","#0e222c",.82,z>0?mint:blue,1.5);
      for (let i=-7;i<=7;i++) {
        for (const [u,v] of [[[i,-7],[i,7]],[[-7,i],[7,i]]]) {
          grid += "M"+project(...u,z).join(" ")+"L"+project(...v,z).join(" ");
        }
        for (let j=-7;j<=7;j++) {
          const [x,y] = project(i,j,z);
          points += dot(x,y, (i+j+z*2)%6 === 0 ? 5 : 2);
        }
      }
      path(svg,grid,"none",.32,mint,.8);
      path(svg,points,z===2?sky:mint,.94);
    }
  }

  function surface(svg) {
    const points = ["", "", ""];
    for (let row=0; row<38; row++) {
      let line="";
      for (let col=0; col<80; col++) {
        const u=(col-39.5)/39.5, v=(row-18.5)/18.5;
        const crest=Math.sin(u*4.6+v*1.6)*Math.cos(v*3.1-u*.58);
        const x=320+u*(240+36*v)+v*20;
        const y=222+v*84-crest*78-Math.cos(u*2.7-v*1.6)*26;
        line+=(col ? "L":"M")+round(x)+" "+round(y);
        const level=crest > .4 ? 2 : crest > -.22 ? 1 : 0;
        points[level]+=dot(x,y,1.7+level*.6);
      }
      path(svg,line,"none",.24,row<19?blue:mint,.85);
    }
    points.forEach((d,i) => path(svg,d,[blue,mint,sky][i],.94));
  }

  grain();
  const plots = Array.from(document.querySelectorAll("[data-plot]"));
  [flow,layers,surface].forEach((draw,i) => draw(plots[i]));
})();
