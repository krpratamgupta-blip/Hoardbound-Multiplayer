// Byte mode, versions 2 through 5 at level L. All four use one RS block.
window.boothQR = function boothQR(canvas, url) {
  if (typeof url !== 'string' || url.length > 106 || /[^\x20-\x7e]/.test(url)) {
    throw new RangeError('The booth QR supports up to 106 printable ASCII characters.');
  }
  const [size,capacity,degree]=[[25,34,10],[29,55,15],[33,80,20],[37,108,26]].find(([,n])=>url.length<=n-2);
  const bytes = [0x40 | (url.length >> 4)];
  let carry = url.length & 15;
  for (const ch of url) {
    const byte = ch.charCodeAt(0);
    bytes.push((carry << 4) | (byte >> 4));
    carry = byte & 15;
  }
  bytes.push(carry << 4); // Four zero terminator bits
  for (let pad = 0; bytes.length < capacity; pad++) bytes.push(pad % 2 ? 0x11 : 0xec);

  function multiply(a, b) {
    let value = 0;
    while (b) {
      if (b & 1) value ^= a;
      a = (a << 1) ^ (a & 128 ? 0x11d : 0);
      b >>= 1;
    }
    return value;
  }
  const generator=Array(degree).fill(0);
  generator[degree-1]=1;
  for(let root=1,j=0;j<degree;j++,root=multiply(root,2)){
    for(let i=0;i<degree;i++)generator[i]=multiply(generator[i],root)^(generator[i+1]||0);
  }
  const check = Array(degree).fill(0);
  for (const byte of bytes) {
    const factor = byte ^ check.shift();
    check.push(0);
    generator.forEach((v, i) => { check[i] ^= multiply(v, factor); });
  }
  bytes.push(...check);

  const grid = Array.from({length: size}, () => Array(size).fill(null));
  function marker(x, y, radius) {
    for (let i = -radius; i <= radius; i++) {
      for (let j = -radius; j <= radius; j++) {
        if (x + i < 0 || x + i >= size || y + j < 0 || y + j >= size) continue;
        const d = Math.max(Math.abs(i), Math.abs(j));
        grid[y + j][x + i] = radius === 4 ? d === 3 || d <= 1 : d !== 1;
      }
    }
  }
  marker(3, 3, 4);
  marker(size-4, 3, 4);
  marker(3, size-4, 4);
  marker(size-7, size-7, 2);
  for (let i = 8; i < size-8; i++) grid[6][i] = grid[i][6] = i % 2 === 0;
  grid[size-8][8] = true;
  // Both copies of the BCH format word for level L and checkerboard mask 0.
  for (let i = 0; i < 15; i++) {
    const dark = Boolean(0x77c4 & (1 << i));
    if (i < 8) grid[i < 6 ? i : i + 1][8] = dark;
    else grid[8][i === 8 ? 7 : 14 - i] = dark;
    if (i < 8) grid[8][size-1-i] = dark;
    else grid[size-15+i][8] = dark;
  }
  let bit = 0, up = true;
  for (let right = size-1; right > 0; right -= 2) {
    if (right === 6) right--; // Skip the vertical timing pattern
    for (let row = 0; row < size; row++) {
      const y = up ? size-1-row : row;
      for (let x = right; x >= right - 1; x--) {
        if (grid[y][x] !== null) continue;
        const data = bit < bytes.length*8 && Boolean(bytes[bit >> 3] & (128 >> (bit % 8)));
        grid[y][x] = data !== ((x + y) % 2 === 0);
        bit++;
      }
    }
    up = !up;
  }
  const scale = 8;
  canvas.width = canvas.height = (size + 8) * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  grid.forEach((row, y) => row.forEach((dark, x) => {
    if (dark) ctx.fillRect((x + 4) * scale, (y + 4) * scale, scale, scale);
  }));
};
