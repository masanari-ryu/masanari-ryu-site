// Local preview only. Never send visitor data or email from preview.
import http from 'node:http';
import worker from '../dist/server/index.js';
const env={OPENAI_API_KEY:'fixture',DB:{prepare:()=>({bind:()=>({first:async()=>({})})})}};
globalThis.fetch=async(url,init)=>{
  if(url!=='https://api.openai.com/v1/responses')return new Response(null,{status:503});
  const {input,text}=JSON.parse(init.body);
  const last=input.at(-1).content;
  if(last.includes('障害'))return new Response(null,{status:429});
  await new Promise(resolve=>setTimeout(resolve,900));
  const talk={question:'',summary:'',core:'',solution:'',firstStep:'',cautions:'',alternative:'',declineReason:'none'};
  const data=/消えたい/.test(last)?{...talk,type:'support',answer:''}
    :/天気|上司/.test(last)?{...talk,type:'chat',answer:'今日の天気はこちらでは調べられません。気象庁のサイトや天気アプリでご確認ください。'}
    :input.length===1&&!last.includes('研修')&&text.format.schema.properties.type.enum.includes('question')
    ?{type:'question',declineReason:'none',question:'作業にお手間がかかっているのですね。現在はどのツールをお使いでしょうか？',summary:'',core:'',solution:'',firstStep:'',cautions:'',alternative:''}
    :{type:'proposal',declineReason:'none',question:'',summary:last,
      core:'手作業の取りまとめを続けてこられたとのこと、ご負担もおありかと存じます。',
      solution:'既存のExcelをPower Queryで読み込み、列名をそろえてから集計表に結合いただけます。',
      firstStep:'まずはサンプルのファイルで取り込み、元データと件数が一致するかお試しいただくとよいかと存じます。',
      cautions:'共有フォルダの権限とExcelの対応状況はご確認が必要です。',
      alternative:'今後はPower Automateで集計の締め切りをTeamsに通知する方法もございます。'};
  return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(data)}]}]});
};
http.createServer(async(req,res)=>{
  const headers=new Headers(req.headers);
  if(headers.has('origin'))headers.set('origin','http://localhost');
  const request=new Request('http://localhost'+req.url,{method:req.method,headers,...(req.method==='POST'?{body:req,duplex:'half'}:{})});
  const response=await worker.fetch(request,env,{});
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
}).listen(Number(process.env.PORT||3000),'127.0.0.1');
