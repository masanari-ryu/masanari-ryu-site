// 裏ページの「100の質問」で遊べるミニゲーム。どちらもオリジナル。
(function(){
  const sound=window.retroSound;
  const drawSprite=(ctx,rows,colors,x,y,scale)=>{
    rows.forEach((row,r)=>{
      for(let c=0;c<row.length;c+=1){
        const color=colors[row[c]];
        if(!color)continue;
        ctx.fillStyle=color;
        ctx.fillRect(Math.round(x)+c*scale,Math.round(y)+r*scale,scale,scale);
      }
    });
  };

  // 15秒よけるだけのレース。96×120ドット、黒＋4色。
  function initRace(){
    const canvas=document.querySelector('#race-canvas');
    const start=document.querySelector('#race-start');
    const message=document.querySelector('#race-message');
    if(!canvas||!start||!message)return;
    const ctx=canvas.getContext('2d');
    const W=96,H=120,LIMIT=15,LANE=16,LEFT=16,CAR_Y=100,STEP=1/30;
    const COLORS={W:'#f4f4f4',C:'#00c8d8',M:'#e048b0',Y:'#f0d820'};
    const CAR=['..####..','.######.','##....##','##....##','########','.######.','.######.','########','##.##.##','##.##.##','########','.#....#.'];
    const GLYPHS={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111',A:'010101111101101',C:'111100100100111',E:'111100111100111',G:'111100101101111',I:'111010010010111',L:'100100100100111',M:'101111111101101',O:'111101101101111',R:'110101110101101',S:'111100111001111',T:'111010010010010','!':'010010010000010'};
    const keys={left:false,right:false};
    let running=false,last=0,rest=0,time=0,x=44,cars=[],nextRow=0,free=1,road=0;

    const dot=(color,dx,dy,w,h)=>{ctx.fillStyle=color;ctx.fillRect(dx,dy,w,h)};
    const car=(cx,cy,color)=>drawSprite(ctx,CAR,{'#':color},cx,cy,1);
    function word(value,tx,ty,color,scale){
      [...value].forEach((letter,index)=>{
        const bits=GLYPHS[letter];
        if(!bits)return;
        for(let i=0;i<15;i+=1)if(bits[i]==='1')dot(color,tx+(index*4+i%3)*scale,ty+Math.floor(i/3)*scale,scale,scale);
      });
    }
    const middle=(value,ty,color,scale)=>word(value,Math.round((W-(value.length*4-1)*scale)/2),ty,color,scale);

    function draw(){
      dot('#000',0,0,W,H);
      for(let y=(Math.floor(road)%16)-16;y<H;y+=16){
        dot(COLORS.C,LEFT-3,y,2,10);dot(COLORS.C,W-LEFT+1,y,2,10);
        dot(COLORS.W,W/2-1,y+4,1,6);
      }
      cars.forEach((o)=>car(o.x,Math.round(o.y),COLORS.M));
      car(Math.round(x),CAR_Y,COLORS.Y);
      dot('#000',0,0,W,9);
      word('TIME '+String(Math.max(0,Math.ceil(LIMIT-time))).padStart(2,'0'),34,2,COLORS.W,1);
    }

    function finish(clear){
      running=false;keys.left=keys.right=false;
      sound.engine.stop();
      dot('#000',10,42,W-20,22);
      middle(clear?'CLEAR!':'MISS!',48,clear?COLORS.Y:COLORS.M,2);
      message.textContent=clear?'15秒よけきりました！':'ぶつかりました。記録は'+Math.floor(time)+'秒です。';
      start.textContent='もう一度';start.hidden=false;
    }

    function step(){
      time+=STEP;
      const speed=62+time*3.4;
      sound.engine.speed(time/LIMIT);
      road+=speed*STEP;
      x=Math.max(LEFT,Math.min(W-LEFT-8,x+((keys.right?1:0)-(keys.left?1:0))*2));
      if(time>=nextRow&&time<LIMIT-1){
        // 空いた車線は毎回となりまでしか動かないので、必ず通り抜けられる
        free=Math.max(0,Math.min(3,free+Math.floor(Math.random()*3)-1));
        const lanes=[0,1,2,3].filter((lane)=>lane!==free).sort(()=>Math.random()-.5).slice(0,time<4?1:2);
        lanes.forEach((lane)=>cars.push({x:LEFT+lane*LANE+4,y:-12}));
        nextRow=time+.95-time*.02;
      }
      cars.forEach((o)=>{o.y+=speed*STEP});
      cars=cars.filter((o)=>o.y<H);
      return cars.some((o)=>Math.abs(o.x-x)<7&&Math.abs(o.y-CAR_Y)<11);
    }

    function tick(now){
      if(!running)return;
      rest+=Math.min((now-last)/1000,.1);last=now;
      while(rest>=STEP){
        rest-=STEP;
        const hit=step();
        if(hit||time>=LIMIT){draw();return finish(!hit)}
      }
      draw();
      window.requestAnimationFrame(tick);
    }

    start.addEventListener('click',()=>{
      if(running)return;
      time=0;rest=0;x=44;cars=[];nextRow=.4;free=1;road=0;
      running=true;start.hidden=true;message.textContent='';
      sound.engine.start();
      canvas.focus({preventScroll:true});
      last=window.performance.now();window.requestAnimationFrame(tick);
    });
    const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
    canvas.addEventListener('keydown',(event)=>{
      const side=map[event.key];
      if(running&&side){keys[side]=true;event.preventDefault()}
    });
    window.addEventListener('keyup',(event)=>{const side=map[event.key];if(side)keys[side]=false});
    canvas.addEventListener('blur',()=>{keys.left=keys.right=false});
    // 画面の左右を押している間、その方向へ動く
    const steer=(event)=>{
      if(!running)return;
      const box=canvas.getBoundingClientRect(),right=event.clientX>box.left+box.width/2;
      keys.right=right;keys.left=!right;
    };
    canvas.addEventListener('pointerdown',(event)=>{if(running){canvas.setPointerCapture(event.pointerId);steer(event)}});
    canvas.addEventListener('pointermove',(event)=>{if(event.buttons)steer(event)});
    ['pointerup','pointercancel'].forEach((type)=>canvas.addEventListener(type,()=>{keys.left=keys.right=false}));
    cars=[{x:20,y:30},{x:68,y:58}];draw();cars=[];
  }

  function initMaze(){
    const canvas=document.querySelector('#maze-canvas');
    const message=document.querySelector('#maze-message');
    const buttons=document.querySelectorAll('[data-maze]');
    if(!canvas||!message||!buttons.length)return;
    const ctx=canvas.getContext('2d');
    const W=240,H=180;
    const MAP=['###########','#...#.....#','###.#.###.#','#...#.#...#','#.###.#.###','#.....#...#','#.#####.#.#','#.#...#.#.#','#.#.#.###.#','#...#...#G#','###########'];
    const CAT=[7,9],DIRS=[[0,-1,'北'],[1,0,'東'],[0,1,'南'],[-1,0,'西']];
    const SCALE=[1,.6,.35,.2,.11];
    const CAT_FACE=['w.....w.','ww...ww.','wwwwwww.','wkwwwkw.','wwwpwww.','.wwwww.w','.wwwwwww','.w.w.w..'],CAT_COLORS={w:'#fff4e0',k:'#222222',p:'#ff8fb0'};
    const CAT_RUN=[
      '.kk.....................k...k...',
      'kwwk...................kwk.kwk..',
      'kwwk...................kwwkwwk..',
      '.kwwk.................kwwwwwwwk.',
      '..kwwk................kwwwkwwkwk',
      '...kwwkkkkkkkkkkkkkkkkwwwwkwwkwk',
      '....kwwwwwwwwwwwwwwwwwwwwwwwwppk',
      '....kwwwwwwwwwwwwwwwwwwwwpwwwwk.',
      '....kwwwwwwwwwwwwwwwwwwwkkkkkk..',
      '...kwwwwwwwwwwwwwwwwwwwwwk......',
      '..kwwwwwwwsssssssswwwwwwwwk.....',
      '.kwwwkwwwkkkkkkkkkkkwwwkwwwk....',
      'kwwwk.kwwwk........kwwwkkwwwk...',
      'kwwk...kwwk.........kwwwk.kwwwk.',
      '.kk.....kk...........kwwk..kwwk.',
      '......................kk....kk..'
    ];
    let px=1,py=1,dir=1,steps=0,rescued=false,done=false,climbing=false,endedAt=0;
    const cell=(cx,cy)=>MAP[cy][cx];
    const wall=(cx,cy)=>cell(cx,cy)==='#';
    const X=(value)=>Math.round(W/2+value*W/2)+.5;
    const Y=(value)=>Math.round(H/2+value*H/2)+.5;

    function lines(points,color){
      ctx.strokeStyle=color;ctx.beginPath();
      points.forEach(([lx,ly],index)=>index?ctx.lineTo(X(lx),Y(ly)):ctx.moveTo(X(lx),Y(ly)));
      ctx.stroke();
    }

    // 上へ向かう階段。手前から奥へ、せまくなりながらのぼる
    function stairs(near,far){
      const STEPS=7,at=(i)=>{const k=i/STEPS;return[(near+(far-near)*k)*.82,near*.96-(near*.96+far*.9)*k]};
      const [topW,topY]=at(STEPS);
      ctx.fillStyle='#fff4c0';ctx.fillRect(X(-topW),Y(-near*.98),X(topW)-X(-topW),Y(topY)-Y(-near*.98));
      for(let i=STEPS-1;i>=0;i-=1){
        const [w,y]=at(i),[w2,y2]=at(i+1),tread=y2+(y-y2)*.35;
        ctx.fillStyle='#120a1e';ctx.fillRect(X(-w2),Y(y2),X(w2)-X(-w2),Y(tread)-Y(y2));
        ctx.fillStyle='#2a1a3a';ctx.fillRect(X(-w),Y(tread),X(w)-X(-w),Y(y)-Y(tread));
        lines([[-w,y],[-w,tread],[w,tread],[w,y],[-w,y]],'#7ee0ff');
        lines([[-w,tread],[-w2,y2],[w2,y2],[w,tread]],'#7ee0ff');
      }
    }

    // 結末の一枚絵。2ドット角でそろえた草原と、駆けだすねこ
    function ending(){
      const dot=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x*2,y*2,w*2,h*2)};
      let seed=7;
      const random=(max)=>{seed=(seed*1103515245+12345)%2147483648;return Math.floor(seed/2147483648*max)};
      ['#5cb8f0','#74c6f4','#90d4f6','#b4e4f8'].forEach((color,i)=>dot(color,0,i*13,120,13));
      [[101,22,10,1],[99,23,14,2],[98,25,16,6],[99,31,14,2],[101,33,10,1]].forEach(([x,y,w,h])=>dot('#fff09a',x,y,w,h));
      [[12,29],[60,33]].forEach(([x,y])=>{dot('#ffffff',x+4,y,10,2);dot('#ffffff',x,y+2,20,3);dot('#ffffff',x+7,y-2,6,2)});
      for(let x=0;x<120;x+=1){
        const far=Math.round(44+Math.sin(x/17)*4),near=Math.round(50+Math.sin(x/23+2)*3);
        dot('#7cc79a',x,far,1,20);dot('#5fb56a',x,near,1,20);
      }
      ['#6cc24a','#5fb441','#52a53a','#459633'].forEach((color,i)=>dot(color,0,56+i*9,120,9));
      for(let i=0;i<90;i+=1){
        const x=random(118),y=58+random(30);
        dot(i%3?'#8ad860':'#38842c',x,y,1,2);dot(i%3?'#8ad860':'#38842c',x+1,y+1,1,1);
      }
      for(let i=0;i<16;i+=1){
        const x=2+random(114),y=59+random(28),color=['#ffffff','#ffe14a','#ff9ad0'][i%3];
        dot(color,x-1,y,3,1);dot(color,x,y-1,1,3);dot('#f0a020',x,y,1,1);
      }
      dot('#38842c',34,80,54,2);dot('#38842c',40,82,42,1);
      [[22,77],[17,74],[25,72]].forEach(([x,y])=>{dot('#d8f0b8',x,y,3,1);dot('#d8f0b8',x+1,y-1,1,1)});
      drawSprite(ctx,CAT_RUN,{k:'#3a2a2a',w:'#fff4e0',s:'#ecd2b0',p:'#ff8fb0'},58,92,4);
      ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='#1d3a6b';ctx.fillStyle='#ffffff';
      [['ねこはげんきにかけだした！',26,15],['END',50,18]].forEach(([value,y,size])=>{
        ctx.font='bold '+size+'px "MS Gothic","Osaka-Mono",monospace';
        ctx.strokeText(value,W/2,y);ctx.fillText(value,W/2,y);
      });
    }

    function draw(){
      if(done){ending();return}
      ctx.fillStyle='#120a1e';ctx.fillRect(0,0,W,H);
      ctx.lineWidth=2;
      const [fx,fy]=DIRS[dir],[rx,ry]=DIRS[(dir+1)%4];
      let thing=null;
      for(let d=0;d<4;d+=1){
        const cx=px+fx*d,cy=py+fy*d,near=SCALE[d],far=SCALE[d+1],shade=['#ffb347','#e08f35','#a8662a','#6e431f'][d];
        if(d&&cell(cx,cy)==='G')thing=['goal',d];
        if(!rescued&&d&&cx===CAT[0]&&cy===CAT[1])thing=['cat',d];
        lines([[-far,far],[far,far]],'#4a3a63'); // 畳のへり
        [-1,1].forEach((side)=>{
          const sx=cx+rx*side,sy=cy+ry*side;
          if(wall(sx,sy)){
            lines([[side*near,-near],[side*far,-far]],shade);
            lines([[side*near,near],[side*far,far]],shade);
          }else{
            lines([[side*near,-far],[side*far,-far]],shade);
            lines([[side*near,far],[side*far,far]],shade);
            lines([[side*near,-near],[side*near,near]],shade);
          }
          lines([[side*far,-far],[side*far,far]],shade);
        });
        if(wall(cx+fx,cy+fy)){
          lines([[-far,-far],[far,-far],[far,far],[-far,far],[-far,-far]],shade);
          break;
        }
      }
      if(thing){
        const size=thing[1]===1?6:thing[1]===2?4:2,base=Y(SCALE[thing[1]]*.82);
        if(thing[0]==='goal')stairs(SCALE[thing[1]],SCALE[thing[1]+1]);
        else drawSprite(ctx,CAT_FACE,CAT_COLORS,W/2-size*4,base-size*8,size);
      }
      ctx.font='bold 12px "MS Gothic","Osaka-Mono",monospace';ctx.textAlign='left';ctx.fillStyle='#7ee0ff';
      ctx.fillText(DIRS[dir][2]+'向き  '+steps+'歩',6,H-6);
      if(rescued){
        drawSprite(ctx,CAT_FACE,CAT_COLORS,W-24,H-24,2);
        ctx.textAlign='right';ctx.fillText('いっしょ',W-30,H-6);
      }
    }

    // 階段をのぼる音が終わってから、結末の絵に変える
    function climb(nx,ny){
      climbing=true;message.textContent='階段をのぼっています…';
      sound.prepare('stairs','happy');sound.play('stairs');
      window.setTimeout(()=>{
        climbing=false;px=nx;py=ny;steps+=1;
        done=true;endedAt=window.performance.now();label();
        sound.play('happy',.1);
        message.textContent='ねこはげんきにかけだした！ END（'+steps+'歩）';
        draw();
      },1000);
    }

    function act(kind){
      if(climbing)return;
      if(done){
        // 押しっぱなしや連打で、結末の絵を飛ばさないようにする
        if(window.performance.now()-endedAt<1500)return;
        px=1;py=1;dir=1;steps=0;rescued=false;done=false;label();
        message.textContent='迷宮の入口です。どこかで、ねこが鳴いています。';draw();return;
      }
      if(kind==='left')dir=(dir+3)%4;
      if(kind==='right')dir=(dir+1)%4;
      let note=DIRS[dir][2]+'を向きました。';
      if(kind==='forward'){
        const nx=px+DIRS[dir][0],ny=py+DIRS[dir][1];
        if(wall(nx,ny))note='ゴツン！ 壁です。';
        else if(cell(nx,ny)==='G'&&!rescued)note='階段だ！ でも、ねこを置いては帰れない。先にねこを助けよう。';
        else if(cell(nx,ny)==='G'){climb(nx,ny);return}
        else{
          px=nx;py=ny;steps+=1;note='一歩すすみました。';
          sound.play('step');
          if(!rescued&&px===CAT[0]&&py===CAT[1]){
            rescued=true;sound.play('meow',.3);note='ねこを助けた！ ねこ「にゃあ。出口は、入口から見て南東のすみだにゃ」';
          }
        }
      }
      message.textContent=note;
      draw();
    }

    // 結末では、まん中のボタンだけを「もう一度遊ぶ」にして残す
    function label(){
      buttons.forEach((button)=>{
        if(button.dataset.maze==='forward')button.textContent=done?'もう一度遊ぶ':'↑ 進む';
        else button.hidden=done;
      });
    }

    buttons.forEach((button)=>button.addEventListener('click',()=>act(button.dataset.maze)));
    canvas.addEventListener('keydown',(event)=>{
      const kind={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'forward'}[event.key];
      if(kind){event.preventDefault();if(!(done&&event.repeat))act(kind)}
    });
    draw();
  }

  initRace();
  initMaze();
})();
