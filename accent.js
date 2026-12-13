/* Restrained WebGL accent behind the hero.
   A sparse lattice of mint points on a tilted plane, drifting slowly.
   It loads after first paint, and stays off on small screens, when the
   visitor asked for less motion, when the connection asks to save data,
   and when WebGL isn't available. Nothing else on the page depends on it. */
(function () {
  "use strict";

  var canvas = document.getElementById("accent");
  if (!canvas) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.innerWidth < 760;
  var saveData = navigator.connection && navigator.connection.saveData;
  if (reduce || small || saveData) return;

  function webgl() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  }
  if (!webgl()) return;

  var src = "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js";

  import(src).then(function (THREE) {
    var hero = canvas.parentElement;

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 1.1, 8.4);
    camera.lookAt(0, 0, 0);

    var COLS = 30, ROWS = 15, GAP = 0.52;
    var positions = new Float32Array(COLS * ROWS * 3);
    var n = 0;
    for (var ix = 0; ix < COLS; ix++) {
      for (var iy = 0; iy < ROWS; iy++) {
        var x = (ix - (COLS - 1) / 2) * GAP;
        var y = (iy - (ROWS - 1) / 2) * GAP;
        var z = Math.sin(ix * 0.42) * Math.cos(iy * 0.36) * 0.55;
        positions[n++] = x;
        positions[n++] = y;
        positions[n++] = z;
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    var mat = new THREE.PointsMaterial({
      color: 0x1c7a5c,
      size: 0.042,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });

    var cloud = new THREE.Points(geo, mat);
    cloud.rotation.x = -0.62;
    cloud.rotation.z = 0.12;
    scene.add(cloud);

    function size() {
      var w = hero.clientWidth || window.innerWidth;
      var h = hero.clientHeight || 520;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    size();
    window.addEventListener("resize", size);

    /* gentle parallax from the pointer, capped so it never feels busy */
    var px = 0, py = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 0.22;
      ty = (e.clientY / window.innerHeight - 0.5) * 0.16;
    }, { passive: true });

    var visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      visible = !document.hidden && visible;
    });

    var t = 0;
    function frame() {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      t += 0.004;
      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;
      cloud.rotation.y = Math.sin(t * 0.5) * 0.16 + px;
      cloud.rotation.x = -0.62 + py * 0.5;
      cloud.position.y = Math.sin(t * 0.6) * 0.09;
      renderer.render(scene, camera);
    }
    frame();

    hero.classList.add("has-accent");
  }).catch(function () { /* the CSS background stands on its own */ });
})();
