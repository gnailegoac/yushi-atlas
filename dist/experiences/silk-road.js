// Coordinates in metres, +Z toward the visitor. No image or model downloads.
(() => {
  'use strict';

  const T = THREE, TAU = Math.PI * 2;
  const wood = 0x70452f, ebony = 0x382622, pine = 0x996337, reed = 0xcf9652;
  const ivory = 0xffdfa6, gold = 0xeaae51, red = 0xad3c2c, navy = 0x263955;
  const cloths = [
    [0x9e312a, 0xd25d36, navy, ivory],
    [0x234763, 0x376983, red, gold],
    [0x247168, 0x428c78, 0x582936, ivory],
    [0xb66b2a, 0xe39941, 0x5e3029, ivory]
  ];
  const clay = [0xce9365, 0xd09b6b, 0xc08151, 0xe4ae7a, 0xb97750, 0xddab7d];
  const glaze = [0x7f392b, 0xa95632, 0xcf7444, 0xd49a60, 0x396666, 0x66513f];
  const stone = [0x655044, 0x91745b, 0x815c41, 0x494040, 0xb5876c];
  const up = new T.Vector3(0, 1, 0);
  const cube = new T.BoxGeometry();
  const rock = new T.DodecahedronGeometry(1);
  const cone = new T.ConeGeometry(1, 1, 6);
  const pole = new T.CylinderGeometry(1, 1, 1, 6);
  const materials = new Map();
  let seed;
  function rand(a, b) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + (b - a) * seed / 4294967296;
  }
  const pick = items => items[Math.floor(rand(0, items.length))];

  function group(parent, x, y, z, yaw = 0) {
    const node = new T.Group();
    node.position.set(x, y, z);
    node.rotation.y = yaw;
    parent.add(node);
    return node;
  }
  function mesh(parent, geometry, color, x, y, z, w = 1, h = 1, d = 1) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({
      color, side: T.DoubleSide, roughness: 1, flatShading: true
    }));
    const node = new T.Mesh(geometry, materials.get(color));
    node.position.set(x, y, z);
    node.scale.set(w, h, d);
    parent.add(node);
    return node;
  }
  const box = (p, x, y, z, w, h, d, c) => mesh(p, cube, c, x, y, z, w, h, d);
  const lump = (p, x, y, z, w, h, d, c) => mesh(p, rock, c, x, y, z, w, h, d);
  const post = (p, x, y, z, r, h, c) => mesh(p, pole, c, x, y, z, r, h, r);
  function drum(p, x, y, z, rt, rb, h, c, n = 12) {
    return mesh(p, new T.CylinderGeometry(rt, rb, h, n), c, x, y, z);
  }
  function rod(p, a, b, r, c) {
    const dir = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const node = post(p, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2, r, dir.length(), c);
    node.quaternion.setFromUnitVectors(up, dir.normalize());
  }
  // A ribbon follows two rails, retaining the folds of fabric in silhouette.
  function ribbon(p, c, a, b) {
    const xyz = [];
    for (let i = 1; i < a.length; i++) {
      xyz.push(...a[i - 1], ...a[i], ...b[i], ...b[i], ...b[i - 1], ...a[i - 1]);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.computeVertexNormals();
    mesh(p, geo, c, 0, 0, 0);
  }
  function lozenge(p, x, y, z, w, h, c) {
    ribbon(p, c, [[x - w/2, y, z], [x, y + h/2, z]], [[x, y - h/2, z], [x + w/2, y, z]]);
  }
  function carpet(p, x, y, z, w, h, tint) {
    const [base, bright, trim, edge] = cloths[tint];
    box(p, x, y, z, w, h, .029, base);
    for (const sign of [-1, 1]) {
      box(p, x + sign*w*.436, y, z+.018, w*.071, h, .006, trim);
      box(p, x + sign*w*.377, y, z+.019, w*.016, h, .006, edge);
      box(p, x, y + sign*h*.433, z+.022, w, h*.055, .005, trim);
      box(p, x, y + sign*h*.382, z+.024, w, h*.015, .005, edge);
      for (const side of [-1, 1]) {
        lozenge(p, x + side*w*.258, y + sign*h*.244, z+.022, w*.12, h*.14, edge);
      }
    }
    lozenge(p, x, y, z+.021, w*.68, h*.697, edge);
    lozenge(p, x, y, z+.024, w*.59, h*.635, trim);
    lozenge(p, x, y, z+.027, w*.41, h*.47, bright);
    lozenge(p, x, y, z+.029, w*.244, h*.265, edge);
    lozenge(p, x, y, z+.031, w*.174, h*.171, base);
    for (let i = 0; i < 15; i++) {
      box(p, x + w*(i - 7)/15, y - h/2 - .027, z, .023, rand(.06, .1), .016, edge);
    }
  }

  function vessel(p, x, y, z, r, h, tint, handles = false) {
    const profile = [[.42, 0], [.87, .28], [1, .56], [.91, .73], [.49, .86],
      [.45, .96], [.57, .97], [.58, 1], [.41, 1], [.38, .86]];
    const geo = new T.LatheGeometry(profile.map(([u, v]) => new T.Vector2(u*r, v*h)), 10);
    mesh(p, geo, tint, x, y, z);
    drum(p, x, y+.9*h, z, r*.395, r*.39, .009, ebony, 10);
    drum(p, x, y+.67*h, z, r*.935, r*.984, h*.056, ivory, 10);
    if (handles) for (const side of [-1, 1]) {
      const handle = new T.TorusGeometry(1, .183, 5, 9);
      mesh(p, handle, tint, x+side*.843*r, y+.785*h, z, r*.39, h*.163, r*.62);
    }
  }

  function poplar(p, x, z, h) {
    const a = rand(-.28, .28);
    const deep = pick([0x49542b, 0x415835, 0x415235, 0x5d602d]);
    const light = pick([0x889043, 0x7b863d, 0x6c893c, 0x989245]);
    rod(p, [x, 0, z], [x+a, h*.71, z], h*.021, 0x806248);
    lump(p, x, h*.51, z, h*.138, h*.33, h*.115, deep);
    lump(p, x+a, h*.733, z, h*.094, h*.292, h*.093, light);
    for (const side of [-1,1]) {
      lump(p, x+side*h*.073, rand(.45,.6)*h, z+h*.045, h*.069, h*.225, h*.09,
        side === 1 ? light : 0x687339).rotation.z = -side*.21;
    }
  }

  // Stepped mud-brick homes, deep-set openings and projecting roof timbers.
  function house(p, x, z, w, h, d, yaw, close) {
    const home = group(p, x, 0, z, yaw);
    const front = d/2, plaster = pick(clay), cap = pick([0xedbb84, 0xcd905b, 0xf0c08e]);
    box(home, 0, h/2 - .05, 0, w, h+.1, d, plaster);
    box(home, 0, h-.24, 0, w+.15, .19, d+.15, cap);
    box(home, 0, h+.24, front-.14, w, .5, .28, plaster);
    for (const side of [-1, 1]) {
      box(home, side*(w/2-.14), h+.22, -.14, .28, .47, d-.28, plaster);
    }
    const doorX = w * rand(-.21, .21);
    box(home, doorX, 1.18, front+.02, 1.45, 2.36, .08, ebony);
    box(home, doorX, 2.38, front+.11, 1.87, .19, .29, wood);
    const count = Math.max(2, Math.floor(w/2.1));
    for (let i = 0; i < count; i++) {
      const wx = w*((i+.5)/count-.5);
      if (h > 4.4 || Math.abs(wx - doorX) > 1.45) {
        box(home, wx, h-1.51, front+.028, .71, 1.03, .09, 0x492f23);
        box(home, wx, h-2.02, front+.12, .97, .13, .32, cap);
      }
    }
    if (close) {
      for (let i = .44; i < w-.25; i += .77) {
        box(home, i-w/2, h-.51, front+.13, .14, .16, .45, wood);
      }
      for (let i = 0; i < 15; i++) {
        const bx = rand(-w*.43, w*.43);
        if (Math.abs(doorX - bx) < 1) continue;
        box(home, bx, rand(.13, 1.4), front+.017, rand(.24, .51), .173, .058, pick(clay));
      }
      if (h > 4.5) carpet(home, w*.26, h-1, front+.31, 1.5, 2.18, pick([0,1,2,3]));
    }
    if (rand(0,1) > .39) {
      const upper = rand(1.4, 3.61);
      box(home, -.1*w, h+upper*.5, -.15*d, w*.62, upper, d*.56, pick(clay));
      box(home, -.1*w, h+upper, -.15*d, w*.65, .21, d*.61, cap);
      for (let i = 0; i < 3; i++) {
        box(home, w*(.14*i-.24), h+upper-.83, d*.13+.04, .44, .76, .18, wood);
      }
    }
  }

  function tower(p, x, z, w, h) {
    const root = group(p, x, 0, z);
    const color = pick(clay);
    // A square frustum is rotated to align the four faces to the street.
    drum(root, 0, h/2-.03, 0, .605*w, .707*w, h+.1, color, 4).rotation.y = TAU/8;
    box(root, 0, h-.75, 0, w*.933, .33, w*.933, 0xd79b64);
    box(root, 0, h-.39, 0, w*.935, .33, w*.935, 0xe6ac76);
    box(root, 0, h-.065, 0, w*.992, .36, w*.992, color);
    for (let j = 0; j < 4; j++) {
      const face = group(root, 0, 0, 0, j*TAU/4);
      for (let i = 0; i < 4; i++) {
        box(face, (i-1.5)*w*.27, h+.41, .42*w, w*.132, .69, w*.146, color);
      }
      for (const sign of [-1, 0, 1]) {
        box(face, sign*w*.234, h-2.06, .445*w, .21, 1.12, .142*w, 0x4b2f23);
      }
    }
    for (const sign of [-1, 1]) {
      box(root, sign*w*.32, h*.39, w*.472, w*.135, h*.78, w*.12, color).rotation.x = -.046;
    }
  }

  function arbor(p, x, z, w, yaw) {
    const trellis = group(p, x, 0, z, yaw);
    for (const side of [-1,1]) {
      for (let i = 0; i <= 3; i++) {
        post(trellis, (i/3-.5)*w, 1.15, side*1.1, .081, 2.4, wood);
      }
      box(trellis, 0, 2.25, side*1.1, w+.43, .142, .13, pine);
    }
    for (let i = -w/2; i <= w/2; i += .66) {
      box(trellis, i, 2.35, 0, .094, .09, 3, wood);
      for (const side of [-1, 0, 1]) {
        lump(trellis, i, rand(2.23, 2.47), side, .77, rand(.28,.5), .76,
          pick([0x73853d, 0x9b993b, 0x526732, 0x697b33]));
      }
      lump(trellis, i+.21, 1.89, 1.38, .12, .225, .151, pick([0x532c42, 0x743c48]));
    }
  }

  window.makeOasis = function () {
    seed = 127;
    const city = new T.Group();
    for (const side of [-1, 1]) {
      box(city, side*21, 2.57, -.44, 34, 5.22, 2.8, 0xc1814e);
      box(city, side*21, 4.79, -.44, 34, .28, 3.1, 0xe4aa70);
      box(city, side*21, -.21, -.44, 34, 3.02, 3.73, 0xb77949);
      box(city, side*7.05, -.48, .64, 6.1, 1.37, 6.1, 0xab7143);
      for (let i = 0; i < 15; i++) {
        box(city, side*(5.05+2.26*i), 5.52, .56, 1.26, .77, .79, 0xd59760);
      }
      tower(city, side*7.05, .64, 6.07, 9.85);
      tower(city, side*21, .51, 4.55, 7.15);
      tower(city, side*35, .6, 5.76, 8.24);
      const banner = group(city, side*7.05, 0, 3.76);
      rod(banner, [-1.14,7.12,0], [1.14,7.12,0], .074, wood);
      box(banner, 0, 7.13, -.19, .138, .17, .49, wood);
      box(banner, 0, 5.11, 0, 1.52, 4.04, .046, 0x913d31);
      for (const x of [-.643,.643]) box(banner, x, 5.11, .035, .073, 4.03, .02, gold);
      for (const y of [3.31, 3.55, 6.73]) box(banner, 0, y, .054, 1.52, .111, .021, gold);
      lozenge(banner, 0, 5.16, .042, 1.112, 2.25, gold);
      lozenge(banner, 0, 5.16, .059, .867, 1.821, 0x3f5055);
      lozenge(banner, 0, 5.16, .068, .48, 1.021, ivory);
      for (let i = 0; i < 4; i++) {
        const x = side*[11.5, 16.4, 24.7, 29.4][i];
        box(city, x, 2, 1.16, 1.35, 4.26, .98, 0xd39257).rotation.x = -.143;
      }
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 5; i++) {
          house(city, side*(8+i*8+rand(-.9, .9)), -7-8*row, rand(6,8),
            rand(3.9,8.2)+1.55*row, 6.5, rand(-.12, .12), false);
        }
      }
      // Keep the orchard on the far bank. The river occupies x = -20..-6.
      for (let i = 0; i < 14; i++) {
        const x = side*rand(side < 0 ? 23 : 10.6, 38);
        poplar(city, x, i < 9 ? rand(-5,-2) : rand(4,6.9), rand(5.6, 12.8));
      }
      if (side > 0) arbor(city, 15.4, 9.05, 9.6, .11);
      arbor(city, side*29.5, 11.5, 10.45, side*.03);
      for (let i = 0; i < 6; i++) {
        const x = side < 0 ? rand(-24,-22) : rand(6.5,9);
        poplar(city, x, 6+i*5.2+rand(-.9,.9), rand(4.6,8));
      }
    }
    // An open road through the gate remains eight metres wide at ground level.
    box(city, 0, 6.87, -.26, 9.33, 2.74, 4.37, 0xdca365);
    box(city, 0, 5.53, -.15, 9.52, .31, 4.68, wood);
    box(city, 0, 8.18, -.35, 9.61, .31, 4.78, 0xf4c183);
    for (let i = -3; i <= 3; i++) {
      box(city, i*1.25, 7.02, 1.97, .49, 1.02, .13, 0x633e28);
      box(city, i*1.25, 7.57, 2.017, .77, .141, .305, 0xf0be82);
    }
    // The canal enters under the west wall. A pair of timber piers supports the lintel.
    box(city, -14, .66, 1.515, 5.5, 2.27, .264, 0x412719);
    box(city, -14, 1.8, 1.716, 6.17, .28, .783, wood);
    for (const x of [-16.65, -14.83, -13.17, -11.35]) post(city, x, .65, 1.788, .134, 2.31, pine);
    house(city, 1, -38, 13, 5.9, 5, -.12, true);
    poplar(city, -2.74, -28, 7.5);
    poplar(city, 3.02, -24, 6.2);
    tower(city, -14, -24, 8.2, 16.3);
    tower(city, 23, -25, 9.4, 17.5);
    window.mergeStatic(city);
    return city;
  };

  function awning(p, w, tint) {
    const [base, bright, trim, edge] = cloths[tint];
    for (const side of [-1,1]) {
      const x = (w/2-.24)*side;
      post(p, x, 1.43, .71, .063, 2.91, wood);
      post(p, x, 1.597, -1.32, .066, 3.24, pine);
      post(p, x, 1.82, -.63, .056, 3.74, wood);
      rod(p, [x, 2.58, .85], [x, 3.5, -.63], .05, pine);
      rod(p, [x, 3.5, -.63], [x, 2.94, -1.65], .05, pine);
      rod(p, [x, 2.03, .71], [x - side*.53, 2.62, .71], .04, wood);
      for (let i = 0; i < 3; i++) post(p, x, 2.47+i*.047, .71, .08, .036, reed);
    }
    rod(p, [-w/2, 2.61, .71], [w/2, 2.61, .71], .061, wood);
    rod(p, [-w/2, 3.52, -.63], [w/2, 3.52, -.63], .068, pine);
    rod(p, [-w/2, 3, -1.32], [w/2, 3, -1.32], .061, wood);
    const n = 11, points = [];
    for (let i = 0; i <= n*2; i++) {
      const x = w*(i/(2*n)-.5);
      const sag = (1 - (2*x/w)**2)*.105 + (i%2)*.042;
      points.push([[x, 2.94-sag, -1.68], [x, 3.09-sag, -1.32], [x, 3.56-sag*.3, -.63],
        [x, 3.14-sag, -.14], [x, 2.87-sag, .36], [x, 2.64-sag*.15, .71],
        [x, 2.57-sag*.68, .91]]);
    }
    for (let i = 0; i < n; i++) {
      const color = i%2 ? bright : base;
      const rails = points.slice(i*2, i*2+3);
      ribbon(p, color, rails[0], rails[1]);
      ribbon(p, color, rails[1], rails[2]);
      const lip = rails.map(row => row[row.length-1]);
      const border = y => lip.map(([a,b,c], j) => [a, b-y-(j%2)*.096, c+y*.22]);
      ribbon(p, color, lip, border(.105));
      ribbon(p, edge, border(.105), border(.134));
      ribbon(p, trim, border(.134), border(.196));
      const [x,y,z] = lip[1];
      post(p, x, y-.323, z+.044, .016, .088, edge);
      drum(p, x, y-.396, z+.038, .015, .047, .1, gold, 5);
    }
  }

  function bowl(p, x, y, z, fruit, r = .36) {
    drum(p, x, y+.086, z, r, .67*r, .17, 0xab703d);
    drum(p, x, y+.16, z, 1.03*r, 1.03*r, .038, reed);
    drum(p, x, y+.13, z, .98*r, .95*r, .018, wood);
    if (fruit === 0) {
      // Grain or a mound of saffron.
      mesh(p, cone, pick([gold, 0xde6a22, 0xf6d89e]), x, y+.27, z, r, .26, r);
      return;
    }
    for (let i = 0; i < 13; i++) {
      const a = i*TAU*.382, d = Math.sqrt(i/13)*r*.8;
      const m = rand(.224,.315)*r;
      lump(p, x + Math.cos(a)*d, y+.22+(.71*r-d)*.6, z + Math.sin(a)*d,
        m, m*.987, m, pick(fruit));
    }
  }

  function fabricRoll(p, x, y, z, length, r, color) {
    drum(p, x, y, z, r, r, length, color).rotation.x = Math.PI/2;
    drum(p, x, y, z+length/2, r*.57, r*.57, .014, reed).rotation.x = Math.PI/2;
    drum(p, x, y, z+length/2+.01, r*.32, r*.32, .015, ebony).rotation.x = Math.PI/2;
    drum(p, x, y, z+.226*length, r+.005, r+.005, .055, gold).rotation.x = Math.PI/2;
  }

  function bamboo(p) {
    const sheaf = group(p, -1.91, 0, .4);
    for (let i = 0; i < 14; i++) {
      const x = .12*Math.cos(i*TAU*.382);
      const z = .137*Math.sin(i*TAU*.382);
      const staff = group(sheaf, x, 0, z);
      staff.rotation.z = .098-x*.82;
      staff.rotation.x = z*.67;
      const h = rand(1.63,2.15), c = pick([0xe8b268, 0xda9845, 0x9e7f38, 0xcb9748]);
      post(staff, 0, h/2, 0, .025, h, c);
      for (let y = .2; y < h-.02; y += .36) {
        post(staff, 0, y, 0, .032, .024, 0x856032);
      }
      post(staff, 0, h-.032, 0, .032, .068, wood);
      post(staff, 0, h-.081, 0, .03, .018, gold);
    }
    drum(sheaf, -.022, .35, 0, .328, .245, .7, 0xa16635);
    for (let i = 0; i < 7; i++) {
      const r = .263+i*.012;
      drum(sheaf, -.022, .062+i*.104, 0, r, r, .036, i%3 ? reed : wood);
    }
  }

  function stall(p, x, z, yaw, kind) {
    const stand = group(p, x, 0, z, yaw);
    const main = kind === 0, w = main ? 5.72 : 4.78;
    const roof = group(stand, 0, 0, 0);
    if (!main) roof.scale.y = [.96, .91, 1.03][kind-1];
    awning(roof, w, kind);
    const back = -1.28;
    if (main) {
      box(stand, 0, 1.45, back-.04, 4.86, 2.78, .04, 0x54342e);
      for (const side of [-1, 1]) {
        carpet(stand, side*1.52, 1.53+side*.11, back, 1.33, 2.48, side > 0 ? 2 : 1);
      }
    } else {
      box(stand, 0, 1.26, back, w-.49, 2.52, .05, 0x956543);
      for (let i = 0; i < 12; i++) {
        box(stand, (i-5.5)*.35, 1.26, back+.04, .312, 2.51, .06, pick([wood, pine, 0x7d4e34]));
      }
      for (const y of [.82, 1.61]) {
        box(stand, 0, y, back+.29, w-.65, .086, .51, wood);
        for (let i = 0; i < 6; i++) {
          const a = .57*(i-2.5);
          if (kind === 1) vessel(stand, a, y+.04, back+.35, .17, rand(.43,.682), pick(glaze));
          else bowl(stand, a, y+.04, back+.35, 0, .248);
        }
      }
    }
    for (const side of [-1,1]) for (const end of [.28,.77]) {
      box(stand, side*1.29, .39, end, .115, .78, .118, wood);
    }
    box(stand, 0, .52, .53, 2.87, .16, .48, wood);
    box(stand, 0, .779, .53, 3.2, .11, .757, pine);
    box(stand, 0, .828, .53, 3.22, .027, .78, cloths[kind][1]);
    if (main) carpet(stand, -.428, .53, .949, 1.34, .633, 1);
    for (const sign of [-1,1]) {
      vessel(stand, sign*1.32, 0, .51, .198, .57, pick(glaze));
    }
    if (main) {
      bamboo(stand);
      // Folded silk with fine contrast hems, and a stack of bolts facing the road.
      for (let i = 0; i < 4; i++) {
        const silk = group(stand, -.84+i*.019, .883+i*.076, .51, rand(-.085,.085));
        box(silk, 0, 0, 0, .947, .081, .618, [0xa53533, 0xdf9939, 0x1f6968, 0xc7462e][i]);
        for (const side of [-1, 1]) {
          box(silk, side*.408, 0, 0, .032, .084, .623, ivory);
          box(silk, side*.365, 0, 0, .013, .084, .623, gold);
        }
      }
      for (let row = 0; row < 2; row++) for (let i = 0; i < 4-row; i++) {
        fabricRoll(stand, .36+i*.277+row*.14, .985+row*.236, .531,
          rand(.61,.711), .136, [navy, red, 0xe69531, 0x2c686c, 0xffdd9e, 0xb03033, 0x477178][i+row*4]);
      }
      vessel(stand, 1.97, 0, .364, .345, 1.06, 0x96452a, true);
      vessel(stand, 2.3, 0, .619, .21, .59, 0x337277, true);
      vessel(stand, 2.19, 0, -.63, .36, 1.42, 0xb76a37, true);
      box(stand, -1.928, .615, -.641, .714, 1.23, .823, wood);
      for (let i = 0; i < 4; i++) {
        fabricRoll(stand, -2.15+i*.176, 1.32, -.63, .71, .091, cloths[i][1]);
      }
    } else {
      const produce = [[0xb43427, 0xd95125, 0xa73424], [0xee8a22, 0xf4b231],
        [0x73942a, 0x96ab40, 0x7c793b], [0x512432, 0x6b3243]];
      for (let i = 0; i < 4; i++) {
        const a = (i-1.5)*.759;
        if (kind === 1) vessel(stand, a, .844, .5, rand(.173,.272), rand(.46,.91), pick(glaze), true);
        else bowl(stand, a, .844, .5, kind === 2 ? produce[i] : 0);
      }
      for (let i = 0; i < 5; i++) {
        vessel(stand, (i%2 === 1 ? 1 : -1)*1.8, 0, .59-i*.47, rand(.224,.34), rand(.62,1.3), pick(glaze), true);
      }
    }
  }

  function overhead(p, z, height, tint) {
    const n = 14, w = 14;
    const edge = i => [w*(i/n-.5), height - 1.05*Math.sin(Math.PI*i/n), z+.172*Math.sin(Math.PI*i/n)];
    for (let i = 0; i < n; i++) {
      const a = edge(i), b = edge(i+1);
      rod(p, a, b, .021, pine);
      const lower = v => [v[0]-.17,v[1]-.24,v[2]+.33];
      const tip = [a[0]+.266,a[1]-.51,a[2]+.421];
      ribbon(p, cloths[(tint+i)%4][0], [a,b], [lower(a),lower(b)]);
      ribbon(p, cloths[(tint+i)%4][1], [lower(a),lower(b)], [tip, [tip[0]+.01,tip[1],tip[2]]]);
    }
  }

  window.makeMarket = function () {
    seed = 128;
    const market = new T.Group();
    for (let i = -3; i <= 3; i++) {
      house(market, i*6.6, rand(-8.3,-7.5), 6.63, rand(4.6,7.55), 6, 0, true);
      house(market, i*7.8, -16, 7.79, rand(7,10), 6.72, 0, false);
    }
    tower(market, -10.3, -6.75, 5.3, 12.77);
    tower(market, 14, -10.25, 5.3, 10.28);
    stall(market, 0, -1, 0, 0);
    for (const side of [-1,1]) {
      const yaw = -side*TAU/4;
      for (let i = 0; i < 3; i++) {
        house(market, side*12.8, 1.8+6.6*i, 6.59, rand(4.3,8.4), 6.3, yaw, true);
      }
      stall(market, side*5.31, -1.63, -side*.135, side > 0 ? 2 : 1);
      stall(market, side*6.72, 3.63, yaw, side > 0 ? 1 : 3);
      stall(market, side*6.91, 8.81, yaw, side > 0 ? 3 : 2);
      stall(market, side*6.83, 14, yaw, side > 0 ? 2 : 1);
      for (let i = 0; i < 3; i++) poplar(market, side*(7.7+i*.6), -3.3, rand(6.1,11));
      poplar(market, side*8.65, 6.2, 7.81);
      for (const z of [1.23, 6.23, 11.36]) {
        post(market, side*7, 2.72, z, .081, 5.44, wood);
        for (let i = 0; i < 3; i++) {
          vessel(market, side*(5.66+i*.59), 0, z+.08, rand(.235,.36), rand(.76,1.21), pick(glaze), true);
        }
      }
    }
    overhead(market, 1.23, 5.41, 0);
    overhead(market, 6.23, 5.36, 1);
    overhead(market, 11.36, 5.38, 2);
    window.mergeStatic(market);
    return market;
  };

  function feltTent(p, x, z, size, yaw, tint) {
    const tent = group(p, x, 0, z, yaw);
    tent.scale.setScalar(size);
    const [border, accent, trim] = cloths[tint];
    const n = 20, felt = pick([0xd6b992, 0xf7e2b5, 0xebd3ac]);
    drum(tent, 0, .93, 0, 2.57, 2.61, 1.93, felt, n);
    drum(tent, 0, 2.27, 0, 1.36, 2.691, .813, 0xf8e5c6, n);
    drum(tent, 0, 2.81, 0, .541, 1.36, .27, felt, n);
    drum(tent, 0, 2.986, 0, .539, .586, .164, wood, n);
    drum(tent, 0, 3.07, 0, .48, .48, .02, ebony, n);
    for (const [y,r,h,c] of [[.145,2.632,.271,trim],[.345,2.63,.068,border],
      [1.027,2.611,.042,wood],[1.535,2.601,.056,border],[1.762,2.608,.281,border],
      [1.924,2.702,.096,trim]]) {
      drum(tent, 0, y, 0, r, r, h, c, n);
    }
    drum(tent, 0, 2.775, 0, 1.011, 1.23, .078, accent, n);
    for (let i = 0; i < n; i++) {
      const segment = group(tent, 0, 0, 0, i*TAU/n);
      rod(segment, [0, 3, .54], [0, 2.69, 1.385], .019, reed);
      rod(segment, [0, 2.69, 1.385], [0, 1.955, 2.707], .022, pine);
      rod(segment, [0, 1.955, 2.707], [0, .25, 2.632], .016, wood);
      if (i > 1 && i < n-1 && i%3 === 0) {
        rod(segment, [0,1.967,2.71], [0,.17,3.217], .014, pine);
        post(segment, 0,.13,3.217,.039,.365,wood);
      }
      const band = group(segment, 0, 1.76, 0, TAU/(2*n));
      lozenge(band, 0, 0, 2.599, .45, .183, ivory);
      lozenge(band, 0, 0, 2.605, .241, .138, trim);
    }
    box(tent, 0, .902, 2.59, 1.15, 1.806, .147, ebony);
    box(tent, 0, .909, 2.671, .983, 1.748, .046, 0x4f2b1b);
    for (const sign of [-1,1]) {
      box(tent, sign*.559, .917, 2.689, .113, 1.824, .234, pine);
      box(tent, sign*.438, .893, 2.751, .152, 1.748, .141, accent).rotation.z = sign*.097;
    }
    box(tent, 0, 1.811, 2.668, 1.472, .173, .357, wood);
    box(tent, 0, .055, 2.782, 1.271, .149, .613, wood);
    rod(tent, [-.65, 1.644, 2.802], [.65,1.644,2.802], .127, 0xc69357);
    for (const side of [-1,1]) {
      rod(tent, [side*.43, 1.644, 2.802], [side*.498,1.644,2.802], .143, trim);
    }
  }

  // Two empty stretches of the corridor frame the journey. The second time
  // we see the same rammed-earth outposts, travellers pass in both directions.
  window.makeFrontier = function () {
    const edge=new T.Group();
    for (const [x,z,s] of [[-9,-4,1],[16,-54,.81],[-31,-102,.68],[13,42,.85]]) {
      const tower=group(edge,x,0,z,.14);
      tower.scale.setScalar(s);
      const earth=drum(tower,0,2,0,3.4,5.2,10,0xb2784a,4);
      earth.rotation.y=Math.PI/4;
      for(let i=0;i<8;i++){
        const layer=drum(tower,0,6.95-i*.67,0,3.43+i*.12,3.46+i*.12,.16,0xcb915c,4);
        layer.rotation.y=Math.PI/4;
      }
      box(tower,0,7.15,0,5.36,.36,5.36,wood);
      for (const side of [-1,1]){
        for(const j of [-2.1,0,2.1]){
          post(tower,side*2.1,8.5,j,.124,2.5,pine);
          box(tower,side*2.1,7.69,j,2.08,.77,1.1,0xca905f).rotation.y=Math.PI/2;
          box(tower,j,7.69,side*2.1,2.08,.77,1.1,0xc28a58);
        }
        box(tower,0,9.94,side*1.52,6.7,.22,3.45,0x453432).rotation.x=side*.31;
        box(tower,0,9.39,side*3.13,7,.25,.17,wood);
      }
      box(tower,0,10.52,0,7.06,.28,.33,ebony);
      post(tower,3.04,7.55,2.14,.076,7.8,wood);
      box(tower,3.04,10.14,2.66,.045,1.82,1.06,red);
      box(tower,3.04,10.83,2.66,.052,.08,1.07,gold);
    }
    return window.mergeStatic(edge);
  };

  window.makeWusun = function () {
    seed=671;
    const meadow=new T.Group();
    feltTent(meadow,0,-7.1,1.56,0,2);
    for (const side of [-1,1]){
      feltTent(meadow,side*8.4,-2.8,1.08,-side*1.08,3);
      feltTent(meadow,side*10,-12,.91,-side*.38,1);
      for(let n=0;n<9;n++)poplar(meadow,side*rand(14,24),rand(-20,5),rand(4,11));
      const gifts=group(meadow,side*2.08,0,-.39,-side*.45);
      box(gifts,0,.16,0,1.46,.32,.85,wood);
      box(gifts,0,.335,0,1.5,.062,.91,red);
      for(let n=-2;n<=2;n++)fabricRoll(gifts,n*.227,.484,0,.8,.11,cloths[1+n%2][1]);
      for(let n=0;n<3;n++)vessel(meadow,side*(3+n*.62),0,-1.65,.273,.64+n*.084,pick(glaze),true);
    }
    return window.mergeStatic(meadow);
  };

  // Individual phase offsets keep the herd from marching in lockstep.
  window.makeHerd = function () {
    seed=1271;
    const flock=new T.Group(),walkers=[];
    for(let i=0;i<12;i++){
      const ox=i%4===0, wool=ox?0x874b2f:pick([0xe4ddc4,0xffedd7,0xf0d3a4]);
      const p=group(flock,0,0,0,Math.PI), torso=group(p,0,0,0);
      if(ox)p.scale.setScalar(1.58);
      const hide=ox?0x4c2a20:0x544137;
      lump(torso,0,.71,0,.346,.35,.664,wool);
      lump(torso,0,.844,-.553,.221,.25,.24,wool);
      lump(torso,0,.856,-.738,.17,.186,.228,hide).rotation.x=-.49;
      for(const s of [-1,1]){
        lump(torso,s*.146,.889,-.759,.033,.033,.039,ebony);
        lump(torso,s*.18,.943,-.631,.101,.044,.05,hide).rotation.z=.58*s;
        if(ox)rod(torso,[s*.108,.941,-.62],[s*.344,1.153,-.61],.038,ivory);
      }
      window.mergeStatic(torso);
      const legs=[];
      for(const x of [-.17,.17])for(const z of [-.37,.37]){
        const leg=group(p,x,.558,z);
        post(leg,0,-.213,0,.055,.44,wool);
        post(leg,0,-.475,0,.05,.16,hide);
        legs.push(window.mergeStatic(leg));
      }
      const x=(i%3-1)*1.19+rand(-.14,.14),z=-9.2-Math.floor(i/3)*2.8+rand(-.3,.3);
      walkers.push(t=>{
        const phase=6*t+i*4.31;
        p.position.set(x,0,z+1.52*t);
        torso.position.y=.028*Math.cos(2*phase);
        legs.forEach((leg,k)=>{leg.rotation.x=(k===0||k===3?1:-1)*.5*Math.sin(phase);});
      });
    }
    flock.userData.animate=t=>walkers.forEach(fn=>fn(t));
    return flock;
  };

  function corral(camp) {
    const corners = [[4,-7], [4,-13], [12,-13], [12,-7]];
    for (let i = 0; i < 4; i++) {
      const [x,z] = corners[i], [a,b] = corners[(i+1)%4];
      const n = (Math.abs(x-a)+Math.abs(z-b))/2;
      const dx = (a-x)/n, dz = (b-z)/n;
      for (let j = 0; j < n; j++) {
        const u = x+dx*j, v = z+dz*j;
        post(camp, u,.661,v,.089,rand(1.43,1.61),wood);
        for (const h of [.57,1.192]) {
          rod(camp, [u,h,v], [u+dx,h+.037,v+dz], .062, pine);
          post(camp, u,h,v,.103,.103,reed);
        }
      }
    }
    box(camp, 8, .37,-6.61, 2.52,.49,.631,wood);
    box(camp, 8, .615,-6.61, 2.28,.022,.42,0x4b544d);
    for (const x of [7.02,8.98]) box(camp,x,.103,-6.61,.23,.239,.76,pine);
  }

  function flames(camp) {
    const fire = group(camp,-3,0,0);
    // One instanced mesh for all the tongues. Each leans and narrows to its own tip.
    const geo = new T.CylinderGeometry(.01, 1, 1, 6, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)+.5, k = .88+Math.sin(y*Math.PI)*.6;
      pos.setXYZ(i, k*pos.getX(i)+y*Math.sin(y*6.5)*.51, y, k*pos.getZ(i));
    }
    const draw = new T.InstancedMesh(geo, new T.MeshBasicMaterial({toneMapped:false}), 12);
    draw.instanceMatrix.setUsage(T.DynamicDrawUsage);
    draw.frustumCulled = false;
    fire.add(draw);
    const tongue = new T.Object3D();
    for (let i = 0; i < 12; i++) {
      draw.setColorAt(i, new T.Color([0xff6023, 0xff9823, 0xffdf72, 0xffac34][i%4]));
    }
    const specks = new T.BufferGeometry();
    const xyz = new T.BufferAttribute(new Float32Array(42), 3).setUsage(T.DynamicDrawUsage);
    specks.setAttribute('position', xyz);
    const sparks = new T.Points(specks, new T.PointsMaterial({
      color: 0xffad42, size: .033, toneMapped: false
    }));
    sparks.frustumCulled = false;
    fire.add(sparks);
    function animate(t) {
      for (let i = 0; i < draw.count; i++) {
        const a = TAU*i/9, r = i < 9 ? .224 : .051;
        const phase = i*2.41+t*(6.73+i*.172);
        const h = (i < 9 ? .512 : .887) + .173*Math.sin(phase)+.102*Math.sin(t*14+i);
        tongue.position.set(Math.sin(a)*r, .193, Math.cos(a)*r);
        tongue.scale.set(.161,h,.148);
        tongue.rotation.set(.163*Math.cos(phase), a, .208*Math.sin(phase*.63)-.125);
        tongue.updateMatrix();
        draw.setMatrixAt(i, tongue.matrix);
      }
      draw.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < xyz.count; i++) {
        const life = (t*.754 + i*.382)%1;
        xyz.setXYZ(i, life*.41+.238*Math.sin(21*i+t*3), .51+life*1.596, .238*Math.cos(i*2+t*2));
      }
      xyz.needsUpdate = true;
    }
    animate(0);
    camp.userData.animate = animate;
  }

  window.makeCamp = function () {
    seed = 135;
    const camp = new T.Group();
    feltTent(camp, -7.178, -3.171, 1.162, .811, 0);
    feltTent(camp, -11.742, -8.61, 1.011, .743, 2);
    feltTent(camp, -6.321, -11.98, .902, .352, 1);
    feltTent(camp, 7.115, -1.871, 1.093, -.832, 1);
    feltTent(camp, 12.02, 1.918, .91, -1.381, 0);
    corral(camp);
    const rack = group(camp, -6.377, 0, 2.577, 1.387);
    for (const side of [-1,1]) post(rack, side*1.962, 1.11, 0, .069, 2.32, wood);
    rod(rack, [-2.162,2.11,0], [2.162,2.11,0], .063, pine);
    for (let i = -1; i <= 1; i++) {
      const h = rand(1.33,1.941);
      carpet(rack, i*1.26, 2.143-h/2, .065, 1.171, h, 1+i);
    }
    for (const [x,z] of [[-4.277,-2.801],[4.631,1.17],[-4.878,1.862],[5.616,-5.177]]) {
      vessel(camp,x,0,z,.293,.718,pick(glaze),true);
      vessel(camp,x+.358,0,z+.214,.181,.398,pick(glaze));
    }
    const hearth = group(camp, -3, 0, 0);
    drum(hearth, 0, .021, 0, .667, .739, .086, 0x40322a);
    for (let i = 0; i < 14; i++) {
      const a = i*TAU/14;
      lump(hearth, .65*Math.cos(a), .111, .65*Math.sin(a), rand(.163,.251),
        rand(.143,.202), .156, pick(stone)).rotation.y = -a;
    }
    for (let i = 0; i < 7; i++) {
      const log = group(hearth, 0,0,0, TAU*i/7);
      rod(log, [0,.147,.532], [.07,.373,-.12], .082, i%2 ? wood : ebony);
    }
    window.mergeStatic(camp);
    flames(camp);
    return camp;
  };
})();
