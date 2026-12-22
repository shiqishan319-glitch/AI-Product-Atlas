// Project a twisted bundle of closed curves onto a tilted orbital plane.
function paint(canvas, kind, light) {
  const {width:w,height:h}=canvas.getBoundingClientRect()
  if (!w || !h) return
  const scale=Math.min(2,window.devicePixelRatio||1.5)
  canvas.width=w*scale;canvas.height=h*scale
  const c=canvas.getContext('2d'), {cos,sin,PI}=Math, tau=PI*2
  c.scale(scale,scale)
  c.translate(w/2,h/2)
  const main=kind===0, u=main?Math.min(w/650,h/430):Math.min(w/200,h/175)
  c.scale(u,u)
  const colors=[
    ['#518bff','#8566ff','#eca5ff'],['#6074ff','#a287ff','#f4c2ff'],
    ['#007aff','#3dc3ff','#96fbff'],['#e84888','#ff8380','#ffd187'],
    ['#00afbe','#6fead9','#ddffd5'],['#ac4cfa','#fa6ada','#ffdcfb'],
    ['#6979ff','#93cfff','#d1ffff'],['#ff4563','#ff9756','#fff0b6'],
    ['#5b82ff','#bc8cff','#ffd6fb'],['#67c384','#a7efbe','#edffca']
  ][kind]
  c.globalCompositeOperation=light?'source-over':'lighter'
  function glow(x,y,r,col,opacity) {
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col);g.addColorStop(1,col+'00')
    c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  let seed=921
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  if(main) {
    glow(-65,25,219,'#283aff',light?.14:.3)
    glow(78,-25,229,'#8d31f8',light?.12:.22)
    for(let i=0;i<520;i++){
      let x=rand()*640-320,y=rand()*420-210,r=rand()**5*1.18+.2
      c.fillStyle=light?'#382581':'#dcdcff';c.globalAlpha=rand()*.75
      c.beginPath();c.arc(x,y,r,0,tau);c.fill()
    }
    for(let [a,b,t,angle] of [[313,86,-.31,3.64],[265,145,.41,5.9],[260,127,-.68,2.05]]){
      c.save();c.rotate(t);c.lineWidth=.8;c.strokeStyle=light?'#8271dc':'#ab9aff';c.globalAlpha=.34
      c.beginPath();c.ellipse(0,0,a,b,0,0,tau);c.stroke()
      let x=a*cos(angle),y=b*sin(angle)
      glow(x,y,14,'#8661ff',.95);glow(x,y,6,'#baa1ff',1)
      c.beginPath();c.fillStyle=light?'#6953fa':'white';c.arc(x,y,2.6,0,tau);c.fill();c.restore()
    }
  } else glow(0,0,110,colors[0],light?.1:.19)
  const count=main?112:41
  const grad=c.createLinearGradient(main?-175:-78,60,main?182:75,-45)
  colors.forEach((color,i)=>grad.addColorStop(i/2,color))
  c.strokeStyle=grad
  for(let j=0;j<count;j++){
    let p=j/count*tau
    c.lineWidth=main?.8:.9
    c.globalAlpha=(light?.39:.51)*(.62+.38*cos(p))
    c.beginPath()
    const steps=main?420:184
    for(let i=0;i<=steps;i++){
      let t=i/steps*tau,x,y
      if(main){
        const r=133+41*cos(3*t+p)+20*sin(2*t-.5)
        const z=58*sin(3*t+p)+55*sin(2*t+.4)
        x=1.12*r*cos(t); y=.77*r*sin(t)+.76*z
        x+=y*.19
      }else{
        const a=kind%9
        const r=53+19*cos((a%4+1)*t+p)
        x=r*cos(t);y=.75*r*sin(t)+21*sin((a%4+1)*t+p)
        if(a===1){x=69*cos(t);y=54*sin(t)*cos(p)+33*sin(p)}
        if(a===2){x=70*cos(t+p*.22);y=52*sin(t*2+p*.22)}
        if(a===3){x=58*cos(t)+20*cos(3*t+p);y=51*sin(t)+20*sin(3*t+p)}
        if(a===4){x=54*cos(t)+23*cos(p);y=29*sin(t)+33*sin(p)}
        if(a===5){x=68*cos(t+p*.38);y=55*sin(3*t+p)}
        if(a===6){x=64*cos(t)*cos(p)+20*sin(p);y=67*sin(t)}
        if(a===7){x=55*cos(t)+15*sin(p);y=58*sin(t)+16*sin(5*t+p)}
        if(a===0){x=60*cos(t)+19*cos(2*t+p);y=60*sin(t)+19*sin(2*t+p)}
      }
      if(i===0)c.moveTo(x,y);else c.lineTo(x,y)
    }
    c.closePath();c.stroke()
  }
}
