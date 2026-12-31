// Fondo de los encuentros de PauseAI: un marco de personas, las que acaban de llegar en naranja y algún sitio libre.
// Devuelve el JS que lo pinta en un <canvas id="k">; con la misma semilla sale siempre igual. Deja libre el centro,
// donde va el texto de la portada cuadrada.
//
//   intensidad: 1 en las portadas; menos en el marco del vídeo, que se ve durante toda la charla.

export const personas = ({ ancho, alto, semilla = 7, intensidad = 1 }) => `
{
  const c = document.getElementById('k').getContext('2d');
  c.save();
  let s = ${semilla};
  const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < 5; i++) r();
  const W = ${ancho}, H = ${alto}, R = Math.min(W, H) * 0.046, paso = R * 2.5, fila = paso * 0.866;
  const persona = (x, y, tipo) => {
    c.save();
    c.translate(x, y);
    c.globalAlpha = ${intensidad};
    c.beginPath(); c.arc(0, 0, R, 0, 7);
    if (tipo === 'libre') {
      c.setLineDash([R * 0.26, R * 0.2]);
      c.lineWidth = R * 0.07;
      c.strokeStyle = '#ff9416';
      c.stroke();
    } else {
      c.fillStyle = tipo === 'nueva' ? '#ff9416' : '#263449';
      c.fill();
      c.clip();
      c.fillStyle = tipo === 'nueva' ? '#ffffff' : '#64748b';
      c.beginPath(); c.arc(0, -R * 0.22, R * 0.34, 0, 7); c.fill();
      c.beginPath(); c.ellipse(0, R * 0.86, R * 0.64, R * 0.6, 0, 0, 7); c.fill();
    }
    c.restore();
  };
  const filas = Math.ceil(H / fila / 2) + 1, columnas = Math.ceil(W / paso / 2) + 1;
  for (let j = -filas; j <= filas; j++) for (let i = -columnas; i <= columnas; i++) {
    const x = W / 2 + (i + (j % 2 ? 0.5 : 0)) * paso, y = H / 2 + j * fila, azar = r();
    // 0 en el centro, 1 en el borde: solo un marco de personas, para que el texto ocupe casi toda la portada.
    const lejos = Math.max(Math.abs(x - W / 2) / (W / 2), Math.abs(y - H / 2) / (H / 2));
    if (lejos > 0.9) persona(x, y, azar < 0.2 ? 'nueva' : azar < 0.3 ? 'libre' : 'miembro');
  }
  c.restore();
}`;
