// 裏ページの「100の質問」で遊べるミニゲーム。どちらもオリジナル。
(function(){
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

  const CABBAGE=['..gggg..','.gGgGgg.','gGgggGgg','gggGgggg','.gwwwwg.','.wwWwWw.','.wWwwww.','..wwww..'];
  const CABBAGE_COLORS={g:'#7fd13b',G:'#3f9a2a',w:'#fffbe0',W:'#cfd8a8'};

  function initRace(){
    const canvas=document.querySelector('#race-canvas');
    const start=document.querySelector('#race-start');
    const message=document.querySelector('#race-message');
    if(!canvas||!start||!message)return;
    const ctx=canvas.getContext('2d');
    const W=240,H=300,GOAL=2000,LIMIT=60,ROAD=132;
    const CHILI=['.....gg.','....gg..','...rrr..','..rrrr..','..rrr...','.rrr....','.rr.....','r.......'];
    const GARLIC=['...ww...','...ww...','..wwww..','.wwPwww.','wwPwwPww','wwPwwPww','.wwwwww.','..wwww..'];
    const ITEMS=[
      {name:'白菜',rows:CABBAGE,colors:CABBAGE_COLORS},
      {name:'唐辛子',rows:CHILI,colors:{g:'#5bd04a',r:'#ff4a3d'}},
      {name:'にんにく',rows:GARLIC,colors:{w:'#fff6ea',P:'#c99ad6'}}
    ];
    // 上から見た軽トラと軽バン
    const TRUCK=['.kyyyyyyk.','.yyyyyyyy.','.yccccccy.','.yccccccy.','.yyyyyyyy.','.tttttttt.','ktbbbbbbtk','.tbbbbbbt.','.tbgbbgbt.','.tbbbbbbt.','.tbbgbbbt.','ktbbbbbbtk','.tttttttt.','.rttttttr.'];
    const VAN=['.vvvvvvvv.','.vccccccv.','kvccccccvk','.vvvvvvvv.','.vsvvvvsv.','.vsvvvvsv.','.vsvvvvsv.','.vvvvvvvv.','kvvvvvvvvk','.vccccccv.','.rvvvvvvr.'];
    const TRUCK_COLORS={k:'#11111c',y:'#ffd23f',c:'#7ee0ff',t:'#e8e8f2',b:'#8a5a34',g:'#7fd13b',r:'#ff4a3d'};
    const VAN_COLORS=['#ff8fc7','#5ce0c0','#b79bff','#f5f0e0'];
    const keys={left:false,right:false};
    let running=false,frame=0,last=0,x=0,speed=0,dist=0,time=0,count=0,stun=0,objects=[],nextObject=0,flash='';
    let best=0;
    try{best=Number(window.localStorage.getItem('ryu_race_best'))||0}catch{}

    const center=(meters)=>W/2+Math.sin(meters/95)*26+Math.sin(meters/41)*10;
    const metersAt=(y)=>dist+(H-60-y)/6;

    function text(value,tx,ty,color,size,align){
      ctx.font='bold '+(size||12)+'px "MS Gothic","Osaka-Mono",monospace';
      ctx.textAlign=align||'left';
      ctx.fillStyle='#000';ctx.fillText(value,tx+1,ty+1);
      ctx.fillStyle=color;ctx.fillText(value,tx,ty);
    }

    function draw(){
      for(let y=0;y<H;y+=4){
        const m=metersAt(y),mid=Math.round(center(m)),left=mid-ROAD/2,band=Math.floor(m/4);
        // 左は海、右は夕方の町
        ctx.fillStyle=band%3===0?'#1f5f9c':'#174b86';ctx.fillRect(0,y,left-10,4);
        ctx.fillStyle='#e6b36a';ctx.fillRect(left-14,y,14,4);
        ctx.fillStyle=band%2?'#5a4a3c':'#665544';ctx.fillRect(left+ROAD,y,W,4);
        ctx.fillStyle=band%2?'#3d3358':'#423861';ctx.fillRect(left,y,ROAD,4);
        ctx.fillStyle='#ffe9b0';ctx.fillRect(left+2,y,2,4);ctx.fillRect(left+ROAD-4,y,2,4);
        if(band%3===0)ctx.fillRect(mid-1,y,2,4);
      }
      for(let n=Math.floor(dist/14);n<Math.floor(dist/14)+7;n+=1){
        const m=n*14,y=H-60-(m-dist)*6,hx=Math.round(center(m)+ROAD/2+8);
        ctx.fillStyle=['#a8433f','#38708a','#7b5a9a'][n%3];ctx.fillRect(hx,Math.round(y),34,24);
        ctx.fillStyle='#ffd98a';ctx.fillRect(hx+5,Math.round(y)+10,6,6);ctx.fillRect(hx+17,Math.round(y)+10,6,6);
      }
      if(GOAL-dist<60){
        const y=Math.round(H-60-(GOAL-dist)*6),left=Math.round(center(GOAL)-ROAD/2);
        ctx.fillStyle='#ff5ce1';ctx.fillRect(left,y,ROAD,16);
        text('わが家',left+ROAD/2,y+13,'#fff',12,'center');
      }
      objects.forEach((o)=>{
        const y=H-60-(o.m-dist)*6,ox=center(o.m)+o.lane;
        if(o.item)drawSprite(ctx,o.item.rows,o.item.colors,ox-8,y-8,2);
        else drawSprite(ctx,VAN,{k:'#11111c',v:o.color,c:'#27405e',s:'#ffffff',r:'#ff4a3d'},ox-10,y-11,2);
      });
      if(!(stun>0&&Math.floor(stun*12)%2))drawSprite(ctx,TRUCK,TRUCK_COLORS,x-10,H-74,2);
      ctx.fillStyle='rgba(0,0,24,.82)';ctx.fillRect(0,0,W,22);
      text('のこり'+Math.max(0,Math.ceil(LIMIT-time))+'秒',6,15,time>LIMIT-10?'#ff7b7b':'#ffff66');
      text('食材'+count,W/2,15,'#8dff8d',12,'center');
      text('あと'+Math.max(0,Math.ceil(GOAL-dist))+'m',W-6,15,'#7ee0ff',12,'right');
      if(flash)text(flash,W/2,60,'#fff',14,'center');
    }

    function finish(goal){
      running=false;keys.left=keys.right=false;
      const score=goal?Math.ceil(LIMIT-time)*20+count*50:count*50;
      if(score>best){best=score;try{window.localStorage.setItem('ryu_race_best',String(best))}catch{}}
      flash='';draw();
      ctx.fillStyle='rgba(0,0,60,.88)';ctx.fillRect(14,96,W-28,96);
      text(goal?'夕飯に間に合った！':'おなかがすいた…',W/2,122,'#ffff66',16,'center');
      text('食材 '+count+'個',W/2,146,'#fff',12,'center');
      text('SCORE '+score+' / BEST '+best,W/2,172,'#8dff8d',12,'center');
      message.textContent=(goal?'夕飯に間に合いました！':'時間切れです。')+' 食材'+count+'個、スコア'+score+'点、自己ベスト'+best+'点。';
      start.textContent='もう一度走る';start.hidden=false;
    }

    function tick(now){
      if(!running)return;
      const dt=Math.min((now-last)/1000,.05);last=now;
      time+=dt;stun=Math.max(0,stun-dt);
      speed=Math.min(stun>0?16:52,speed+(stun>0?0:26*dt));
      dist+=speed*dt;
      const direction=(keys.right?1:0)-(keys.left?1:0);
      const mid=center(dist),side=ROAD/2-13;
      x=Math.max(mid-side,Math.min(mid+side,x+direction*150*dt));
      if(dist>nextObject&&dist<GOAL-70){
        const m=dist+45,item=Math.random()<.45?ITEMS[Math.floor(Math.random()*ITEMS.length)]:null;
        objects.push({m,lane:(Math.floor(Math.random()*4)-1.5)*30,item,v:item?0:17,color:VAN_COLORS[Math.floor(Math.random()*VAN_COLORS.length)]});
        nextObject=dist+13+Math.random()*9-Math.min(6,dist/350);
      }
      objects=objects.filter((o)=>{
        o.m+=o.v*dt;
        const y=H-60-(o.m-dist)*6,ox=center(o.m)+o.lane;
        if(Math.abs(ox-x)<17&&Math.abs(y-(H-60))<(o.item?20:22)){
          if(o.item){count+=1;flash=o.item.name+' ゲット！';window.setTimeout(()=>{flash=''},600);return false}
          if(stun<=0){stun=1.1;speed=10;flash='ごつん！';window.setTimeout(()=>{flash=''},600);return false}
        }
        return y<H+30;
      });
      if(dist>=GOAL)return finish(true);
      if(time>=LIMIT)return finish(false);
      draw();
      frame=window.requestAnimationFrame(tick);
    }

    function begin(){
      window.cancelAnimationFrame(frame);
      dist=0;time=0;count=0;stun=0;speed=20;objects=[];nextObject=10;flash='';x=center(0);
      running=true;start.hidden=true;message.textContent='';
      canvas.focus({preventScroll:true});
      last=window.performance.now();frame=window.requestAnimationFrame(tick);
    }

    start.addEventListener('click',begin);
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
    x=center(0);
    objects=[{m:14,lane:-45,item:ITEMS[0],v:0},{m:24,lane:15,item:null,v:0,color:VAN_COLORS[1]},{m:31,lane:-15,item:ITEMS[1],v:0}];
    draw();objects=[];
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
    let px=1,py=1,dir=1,steps=0,done=false;
    const cell=(cx,cy)=>MAP[cy][cx];
    const wall=(cx,cy)=>cell(cx,cy)==='#';
    const X=(value)=>Math.round(W/2+value*W/2)+.5;
    const Y=(value)=>Math.round(H/2+value*H/2)+.5;

    function lines(points,color){
      ctx.strokeStyle=color;ctx.beginPath();
      points.forEach(([lx,ly],index)=>index?ctx.lineTo(X(lx),Y(ly)):ctx.moveTo(X(lx),Y(ly)));
      ctx.stroke();
    }

    function draw(){
      ctx.fillStyle='#120a1e';ctx.fillRect(0,0,W,H);
      ctx.lineWidth=2;
      const [fx,fy]=DIRS[dir],[rx,ry]=DIRS[(dir+1)%4];
      let thing=null;
      for(let d=0;d<4;d+=1){
        const cx=px+fx*d,cy=py+fy*d,near=SCALE[d],far=SCALE[d+1],shade=['#ffb347','#e08f35','#a8662a','#6e431f'][d];
        if(d&&cell(cx,cy)==='G')thing=['goal',d];
        if(d&&cx===CAT[0]&&cy===CAT[1])thing=['cat',d];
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
        if(thing[0]==='goal')drawSprite(ctx,CABBAGE,CABBAGE_COLORS,W/2-size*4,base-size*8,size);
        else drawSprite(ctx,['w.....w.','ww...ww.','wwwwwww.','wkwwwkw.','wwwpwww.','.wwwww.w','.wwwwwww','.w.w.w..'],{w:'#fff4e0',k:'#222',p:'#ff8fb0'},W/2-size*4,base-size*8,size);
      }
      ctx.font='bold 12px "MS Gothic","Osaka-Mono",monospace';ctx.textAlign='left';ctx.fillStyle='#7ee0ff';
      ctx.fillText(DIRS[dir][2]+'向き  '+steps+'歩',6,H-6);
    }

    function act(kind){
      if(done){px=1;py=1;dir=1;steps=0;done=false;message.textContent='迷宮の入口に戻りました。';draw();return}
      if(kind==='left')dir=(dir+3)%4;
      if(kind==='right')dir=(dir+1)%4;
      let note=DIRS[dir][2]+'を向きました。';
      if(kind==='forward'){
        const nx=px+DIRS[dir][0],ny=py+DIRS[dir][1];
        if(wall(nx,ny))note='ゴツン！ 壁です。';
        else{
          px=nx;py=ny;steps+=1;note='一歩すすみました。';
          if(px===CAT[0]&&py===CAT[1])note='ねこ「にゃあ。白菜なら、入口から見て南東のすみだにゃ」';
          if(cell(px,py)==='G'){
            done=true;note='幻の白菜を見つけた！ '+steps+'歩でクリア！ どれかのボタンで最初から遊べます。';
          }
        }
      }
      message.textContent=note;
      draw();
      if(done)drawSprite(ctx,CABBAGE,CABBAGE_COLORS,W/2-48,H/2-52,12);
    }

    buttons.forEach((button)=>button.addEventListener('click',()=>act(button.dataset.maze)));
    canvas.addEventListener('keydown',(event)=>{
      const kind={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'forward'}[event.key];
      if(kind){event.preventDefault();act(kind)}
    });
    draw();
  }

  initRace();
  initMaze();
})();
