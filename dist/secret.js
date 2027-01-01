(function(){
  const counter=document.querySelector('#access-counter');
  const form=document.querySelector('#bbs-form');
  const posts=document.querySelector('#bbs-posts');
  const status=document.querySelector('#bbs-status');
  const submitButton=form.querySelector('button[type="submit"]');

  function formatCounter(value){
    return String(Math.max(0,Number(value)||0)).padStart(6,'0');
  }

  function formatDate(value){
    const date=new Date(value);
    if(Number.isNaN(date.getTime()))return String(value||'');
    return new Intl.DateTimeFormat('ja-JP',{
      year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'
    }).format(date);
  }

  function createPost(post){
    const article=document.createElement('article');
    article.className=post.name==='管理人'&&/^Re[:：]/.test(post.title)?'bbs-post reply':'bbs-post';

    const heading=document.createElement('h3');
    heading.textContent='['+post.id+'] '+post.title;

    const meta=document.createElement('p');
    meta.className='bbs-meta';
    meta.textContent='Name：'+post.name+'　 Date：'+formatDate(post.created_at);

    const message=document.createElement('p');
    String(post.message).split('\n').forEach(function(line,index){
      if(index)message.appendChild(document.createElement('br'));
      message.appendChild(document.createTextNode(line));
    });

    article.append(heading,meta,message);
    return article;
  }

  function renderPosts(items){
    posts.replaceChildren();
    items.forEach(function(post){posts.appendChild(createPost(post))});
    if(!items.length){
      const empty=document.createElement('p');
      empty.className='bbs-note';
      empty.textContent='まだ書き込みはありません。最初の書き込みをどうぞ！';
      posts.appendChild(empty);
    }
  }

  async function loadState(){
    const response=await fetch('/api/secret/state',{headers:{accept:'application/json'}});
    if(!response.ok)throw new Error('load_failed');
    const data=await response.json();
    counter.textContent=formatCounter(data.count);
    renderPosts(data.posts||[]);
  }

  loadState().catch(function(){
    status.textContent='カウンターと掲示板を読み込めませんでした。少し時間を置いて再読み込みしてください。';
  });

  form.addEventListener('submit',async function(event){
    event.preventDefault();
    if(!form.reportValidity())return;

    const data=new FormData(form);
    const payload={
      name:String(data.get('name')||'').trim(),
      title:String(data.get('title')||'').trim(),
      message:String(data.get('message')||'').trim(),
      website:String(data.get('website')||'')
    };

    submitButton.disabled=true;
    status.textContent='書き込み中です…';
    try{
      const response=await fetch('/api/secret/posts',{
        method:'POST',
        headers:{'content-type':'application/json','accept':'application/json'},
        body:JSON.stringify(payload)
      });
      const result=await response.json().catch(function(){return {}});
      if(!response.ok)throw new Error(result.error||'書き込みに失敗しました。');
      form.reset();
      status.textContent='書き込みありがとうございました！';
      await loadState();
    }catch(error){
      status.textContent=error.message||'書き込みに失敗しました。少し時間を置いてお試しください。';
    }finally{
      submitButton.disabled=false;
    }
  });

  function initFlyGame(){
    const area=document.querySelector('#fly-game-area');
    const startButton=document.querySelector('#game-start');
    const scoreOutput=document.querySelector('#game-score');
    const highOutput=document.querySelector('#game-high');
    const timeOutput=document.querySelector('#game-time');
    const countdown=document.querySelector('#game-countdown');
    const result=document.querySelector('#game-result');
    const resultTitle=document.querySelector('#game-result-title');
    const resultScore=document.querySelector('#game-result-score');
    const resultBlack=document.querySelector('#game-result-black');
    const resultSilver=document.querySelector('#game-result-silver');
    const resultGold=document.querySelector('#game-result-gold');
    const highMessage=document.querySelector('#game-high-message');
    const rankingForm=document.querySelector('#game-ranking-form');
    const rankingName=document.querySelector('#game-ranking-name');
    const rankingSkip=document.querySelector('#game-ranking-skip');
    const entryStatus=document.querySelector('#game-entry-status');
    const rankingBody=document.querySelector('#game-ranking-body');
    const rankingEmpty=document.querySelector('#game-ranking-empty');
    const rankingStatus=document.querySelector('#game-ranking-status');
    const rankingSubmit=rankingForm?rankingForm.querySelector('button[type="submit"]'):null;
    if(!area||!startButton||!scoreOutput||!highOutput||!timeOutput||!countdown||!result||!resultTitle||!resultScore||!resultBlack||!resultSilver||!resultGold||!highMessage||!rankingForm||!rankingName||!rankingSkip||!entryStatus||!rankingBody||!rankingEmpty||!rankingStatus||!rankingSubmit)return;

    const storageKey='ryu_fly_game_high_score';
    const gameDuration=30000;
    const flySize=48;
    const difficultyPhases=[
      {until:10000,maxFlies:3,spawnInterval:500,lifetime:2000},
      {until:20000,maxFlies:5,spawnInterval:280,lifetime:1600},
      {until:25000,maxFlies:7,spawnInterval:180,lifetime:1200},
      {until:gameDuration,maxFlies:10,spawnInterval:110,lifetime:900}
    ];
    const activeFlies=new Set();
    const reducedMotion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
    let running=false;
    let score=0;
    let blackHits=0;
    let silverHits=0;
    let goldHits=0;
    let highScore=readHighScore();
    let startedAt=0;
    let nextSpawnAt=0;
    let currentDifficulty=null;
    let frameId=0;
    let shownTime=30;
    let shownCountdown=null;
    let rankingScores=[];
    let rankingScore=null;
    let registering=false;
    let roundToken=0;

    function readHighScore(){
      try{
        const value=Number.parseInt(window.localStorage.getItem(storageKey)||'0',10);
        return Number.isFinite(value)&&value>0?value:0;
      }catch{
        return 0;
      }
    }

    function saveHighScore(value){
      try{
        window.localStorage.setItem(storageKey,String(value));
      }catch{
        // 保存できない環境でもゲームは継続する。
      }
    }

    function formatRankingDate(value){
      const date=new Date(value);
      if(Number.isNaN(date.getTime()))return '--/--';
      const month=String(date.getMonth()+1).padStart(2,'0');
      const day=String(date.getDate()).padStart(2,'0');
      return month+'/'+day;
    }

    function createRankingRow(entry){
      const row=document.createElement('tr');
      const rankCell=document.createElement('td');
      const nameCell=document.createElement('td');
      const scoreCell=document.createElement('td');
      const dateCell=document.createElement('td');
      rankCell.textContent=String(entry.rank);
      nameCell.textContent=String(entry.name||'名無しさん');
      scoreCell.className='game-ranking-score';
      scoreCell.textContent=formatCounter(entry.score);
      dateCell.textContent=formatRankingDate(entry.created_at);
      row.append(rankCell,nameCell,scoreCell,dateCell);
      return row;
    }

    function renderRanking(items){
      rankingScores=Array.isArray(items)?items.slice(0,5):[];
      rankingBody.replaceChildren();
      rankingScores.forEach(function(entry){rankingBody.appendChild(createRankingRow(entry))});
      rankingEmpty.hidden=rankingScores.length>0;
    }

    async function loadRanking(){
      const response=await fetch('/api/secret/scores',{headers:{accept:'application/json'}});
      if(!response.ok)throw new Error('ranking_load_failed');
      const data=await response.json();
      renderRanking(data.scores||[]);
      rankingStatus.textContent='';
      return rankingScores;
    }

    function showRankingLoadError(){
      rankingStatus.textContent='ランキングを読み込めませんでした。時間を置いて再読み込みしてください。';
    }

    function setEntryDisabled(disabled){
      rankingName.disabled=disabled;
      rankingSubmit.disabled=disabled;
      rankingSkip.disabled=disabled;
    }

    function hideRankingForm(){
      rankingForm.hidden=true;
      rankingForm.reset();
      entryStatus.textContent='';
      rankingScore=null;
      setEntryDisabled(false);
    }

    function isTopFive(finalScore,items){
      return items.length<5||finalScore>Number(items[4].score);
    }

    async function offerRankingEntry(finalScore,token){
      hideRankingForm();
      try{
        const scores=await loadRanking();
        if(token!==roundToken||running||!isTopFive(finalScore,scores))return;
        rankingScore=finalScore;
        rankingForm.hidden=false;
        rankingName.focus();
      }catch{
        if(token===roundToken&&!running)showRankingLoadError();
      }
    }

    function updateScoreboard(){
      scoreOutput.textContent=formatCounter(score);
      highOutput.textContent=formatCounter(highScore);
      timeOutput.textContent=String(shownTime);
      timeOutput.classList.toggle('game-time-counter--last-five',running&&shownTime>0&&shownTime<=5);
      updateCountdown();
    }

    function hideCountdown(){
      shownCountdown=null;
      countdown.hidden=true;
      countdown.classList.remove('game-countdown--active');
      countdown.textContent='';
    }

    function updateCountdown(){
      const value=running&&shownTime>0&&shownTime<=5?shownTime:null;
      if(value===null){
        if(shownCountdown!==null||!countdown.hidden)hideCountdown();
        return;
      }
      if(value===shownCountdown)return;
      shownCountdown=value;
      countdown.textContent=String(value);
      countdown.hidden=false;
      countdown.classList.remove('game-countdown--active');
      void countdown.offsetWidth;
      countdown.classList.add('game-countdown--active');
    }

    function getDifficulty(elapsed){
      return difficultyPhases.find(function(phase){return elapsed<phase.until})||difficultyPhases[difficultyPhases.length-1];
    }

    function removeFly(fly){
      if(!activeFlies.has(fly))return;
      activeFlies.delete(fly);
      fly.button.remove();
    }

    function clearFlies(){
      activeFlies.forEach(function(fly){fly.button.remove()});
      activeFlies.clear();
    }

    function showHit(fly){
      const hit=document.createElement('span');
      hit.className='game-hit';
      hit.textContent=fly.kind==='gold'?'★金バエ★':fly.kind==='silver'?'☆銀バエ☆':'★ヒット★';
      const maxLeft=Math.max(4,area.clientWidth-112);
      hit.style.left=Math.max(4,Math.min(fly.x,maxLeft))+'px';
      hit.style.top=Math.max(4,Math.min(fly.y,area.clientHeight-34))+'px';
      area.appendChild(hit);
      window.setTimeout(function(){hit.remove()},300);
    }

    function hitFly(fly){
      if(!running||!activeFlies.has(fly))return;
      window.retroSound.play('smash');
      removeFly(fly);
      score+=fly.kind==='gold'?30:fly.kind==='silver'?20:10;
      if(fly.kind==='gold')goldHits+=1;
      else if(fly.kind==='silver')silverHits+=1;
      else blackHits+=1;
      showHit(fly);
      updateScoreboard();
    }

    function spawnFly(now,difficulty){
      if(!running||activeFlies.size>=difficulty.maxFlies)return;
      const r=Math.random();
      const kind=r<0.04?'gold':r<0.16?'silver':'black';
      const button=document.createElement('button');
      button.type='button';
      button.className='game-fly game-fly--'+kind;
      button.setAttribute('aria-label',kind==='gold'?'金バエ、30点':kind==='silver'?'銀バエ、20点':'ハエ、10点');

      const emoji=document.createElement('span');
      emoji.className='fly-emoji';
      emoji.setAttribute('aria-hidden','true');
      emoji.textContent='🪰';
      button.appendChild(emoji);
      if(kind!=='black'){
        const marker=document.createElement('span');
        marker.className='fly-marker';
        marker.setAttribute('aria-hidden','true');
        marker.textContent=kind==='gold'?'★':'☆';
        button.appendChild(marker);
      }

      const speed=kind==='gold'?124:kind==='silver'?93:62;
      const angle=Math.random()*Math.PI*2;
      const fly={
        button,
        kind,
        speed,
        x:Math.random()*Math.max(0,area.clientWidth-flySize),
        y:Math.random()*Math.max(0,area.clientHeight-flySize),
        vx:Math.cos(angle)*speed,
        vy:Math.sin(angle)*speed,
        lastAt:now,
        turnAt:now+250+Math.random()*500,
        expiresAt:now+difficulty.lifetime
      };
      button.style.transform='translate('+Math.round(fly.x)+'px,'+Math.round(fly.y)+'px)';
      button.addEventListener('click',function(){hitFly(fly)});
      activeFlies.add(fly);
      area.appendChild(button);
    }

    function moveFly(fly,now){
      if(now>=fly.expiresAt){
        removeFly(fly);
        return;
      }
      if(reducedMotion.matches){
        fly.lastAt=now;
        return;
      }

      const elapsed=Math.min((now-fly.lastAt)/1000,0.05);
      if(now>=fly.turnAt){
        const angle=Math.atan2(fly.vy,fly.vx)+(Math.random()-0.5)*1.4;
        fly.vx=Math.cos(angle)*fly.speed;
        fly.vy=Math.sin(angle)*fly.speed;
        fly.turnAt=now+250+Math.random()*500;
      }

      fly.x+=fly.vx*elapsed;
      fly.y+=fly.vy*elapsed;
      const maxX=Math.max(0,area.clientWidth-flySize);
      const maxY=Math.max(0,area.clientHeight-flySize);
      if(fly.x<=0){fly.x=0;fly.vx=Math.abs(fly.vx)}
      else if(fly.x>=maxX){fly.x=maxX;fly.vx=-Math.abs(fly.vx)}
      if(fly.y<=0){fly.y=0;fly.vy=Math.abs(fly.vy)}
      else if(fly.y>=maxY){fly.y=maxY;fly.vy=-Math.abs(fly.vy)}
      fly.button.style.transform='translate('+Math.round(fly.x)+'px,'+Math.round(fly.y)+'px)';
      fly.lastAt=now;
    }

    function formatResultLine(label,hits,points){
      return label+'：'+String(hits).padStart(2,' ')+'匹 × '+points+'点 ＝ '+String(hits*points).padStart(3,' ')+'点';
    }

    function endGame(){
      running=false;
      frameId=0;
      shownTime=0;
      clearFlies();
      const blackScore=blackHits*10;
      const silverScore=silverHits*20;
      const goldScore=goldHits*30;
      score=blackScore+silverScore+goldScore;
      if(score>highScore){
        highScore=score;
        saveHighScore(highScore);
        highMessage.textContent='★☆★ ハイスコア更新！！ ★☆★';
      }
      updateScoreboard();
      resultTitle.textContent='TIME UP！';
      resultScore.textContent='スコア：'+formatCounter(score);
      resultBlack.textContent=formatResultLine('黒バエ',blackHits,10);
      resultSilver.textContent=formatResultLine('銀バエ',silverHits,20);
      resultGold.textContent=formatResultLine('金バエ',goldHits,30);
      result.hidden=false;
      startButton.hidden=false;
      startButton.disabled=false;
      startButton.textContent='もう一度あそぶ';
      offerRankingEntry(score,roundToken);
    }

    function gameLoop(now){
      if(!running)return;
      const elapsed=now-startedAt;
      if(elapsed>=gameDuration){
        endGame();
        return;
      }
      const difficulty=getDifficulty(elapsed);
      if(difficulty!==currentDifficulty){
        currentDifficulty=difficulty;
        nextSpawnAt=now;
      }

      const remaining=Math.max(0,Math.ceil((gameDuration-elapsed)/1000));
      if(remaining!==shownTime){
        shownTime=remaining;
        updateScoreboard();
      }

      activeFlies.forEach(function(fly){moveFly(fly,now)});
      if(now>=nextSpawnAt){
        if(activeFlies.size<difficulty.maxFlies)spawnFly(now,difficulty);
        nextSpawnAt=now+difficulty.spawnInterval;
      }
      frameId=window.requestAnimationFrame(gameLoop);
    }

    function startGame(){
      if(running)return;
      if(frameId)window.cancelAnimationFrame(frameId);
      clearFlies();
      score=0;
      blackHits=0;
      silverHits=0;
      goldHits=0;
      shownTime=30;
      roundToken+=1;
      highMessage.textContent='';
      hideRankingForm();
      result.hidden=true;
      startButton.disabled=true;
      startButton.hidden=true;
      running=true;
      window.retroSound.prepare('smash','dodge');
      updateScoreboard();
      startedAt=window.performance.now();
      nextSpawnAt=startedAt;
      currentDifficulty=null;
      frameId=window.requestAnimationFrame(gameLoop);
    }

    rankingForm.addEventListener('submit',async function(event){
      event.preventDefault();
      if(registering||rankingScore===null)return;

      const submittedScore=rankingScore;
      registering=true;
      setEntryDisabled(true);
      entryStatus.textContent='登録中です…';
      try{
        const response=await fetch('/api/secret/scores',{
          method:'POST',
          headers:{'content-type':'application/json','accept':'application/json'},
          body:JSON.stringify({name:rankingName.value,score:submittedScore})
        });
        const data=await response.json().catch(function(){return {}});
        if(!response.ok)throw new Error('ranking_submit_failed');
        if(Array.isArray(data.scores))renderRanking(data.scores);
        else await loadRanking();
        rankingForm.hidden=true;
        rankingForm.reset();
        rankingScore=null;
        entryStatus.textContent='';
      }catch{
        entryStatus.textContent='登録できませんでした。時間を置いてお試しください。';
      }finally{
        registering=false;
        setEntryDisabled(false);
      }
    });

    rankingSkip.addEventListener('click',function(){
      if(registering)return;
      hideRankingForm();
      loadRanking().catch(showRankingLoadError);
    });

    highOutput.textContent=formatCounter(highScore);
    startButton.addEventListener('click',startGame);
    // ハエのいない所を叩いたら空振り
    area.addEventListener('click',function(event){
      if(running&&!event.target.closest('.game-fly'))window.retroSound.play('dodge');
    });
    loadRanking().catch(showRankingLoadError);
  }

  initFlyGame();
})();
