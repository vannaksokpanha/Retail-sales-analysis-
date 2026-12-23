(function(){
  const B='font:13px/1.5 system-ui,sans-serif;color:#0f172a';
  const box=h=>'<div style="'+B+';box-sizing:border-box;width:100%;max-width:100%;overflow-wrap:anywhere;word-break:break-word;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px">'+h+'</div>';
  const pc=x=>(100*x).toFixed(1)+'%';
  const bar=(l,v,m,c,sel,t)=>{
    const w=Math.max(0,Math.min(100,Math.abs(v)/m*100));
    return '<div style="box-sizing:border-box;min-width:0;max-width:100%;margin:8px 0;padding:8px 10px;border-radius:8px;border:2px solid '+(sel?c:'transparent')+';background:'+(sel?'#eef2ff':'transparent')+'">'+
    '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px"><span style="min-width:0;overflow-wrap:anywhere;word-break:break-word">'+(sel?'▸ ':'')+l+'</span><b style="flex:none;color:'+(v<0?'#b91c1c':'#0f172a')+'">'+t+'</b></div>'+
    '<div style="height:12px;background:#e2e8f0;border-radius:6px;margin-top:5px"><div style="height:12px;width:'+w+'%;background:'+c+';border-radius:6px"></div></div></div>';
  };
  const groups=(root,rows,desc,max)=>{
    const m=max||Math.max.apply(null,rows.map(r=>Math.abs(r[1])));
    window.labUI(root,'Select group',1,rows.length,1,k=>{
      const i=k-1;let h='<b>'+desc+'</b>';
      rows.forEach((r,j)=>{h+=bar(r[0],r[1],m,r[2],j===i,r[3]);});
      return box(h+'<div style="margin-top:8px;overflow-wrap:anywhere">Selected: <b>'+rows[i][0]+'</b> — <b style="color:'+rows[i][2]+'">'+rows[i][3]+'</b></div>');
    });
  };
  const choose=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r;};
  const binom=root=>{
    const n=10,p=1871/5196,q=1-p,pmf=[];
    for(let i=0;i<=n;i++)pmf[i]=choose(n,i)*Math.pow(p,i)*Math.pow(q,n-i);
    const mx=Math.max.apply(null,pmf),tail=k=>pmf.slice(k).reduce((a,b)=>a+b,0);
    window.labUI(root,'Cutoff k',1,10,5,k=>{
      let bars='<div style="display:flex;gap:3px;align-items:flex-end;height:138px;max-width:100%;margin:12px 0 4px">';
      for(let i=0;i<=n;i++){
        const h=Math.max(2,pmf[i]/mx*84),hot=i>=k;
        bars+='<div title="P(X='+i+') = '+pmf[i].toFixed(4)+'" style="flex:1 1 0;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center">'+
        '<div style="width:80%;height:'+h.toFixed(1)+'%;background:'+(hot?'#f97316':'#bfdbfe')+';border-radius:4px 4px 0 0"></div>'+
        '<div style="font-size:11px;line-height:16px;color:'+(hot?'#c2410c':'#64748b')+';font-weight:'+(hot?'700':'400')+'">'+i+'</div></div>';
      }
      bars+='</div>';
      const t=tail(k);
      return box('<div><b>Binomial loss model:</b> n = 10 discounted rows, p = 1,871 / 5,196 ≈ '+p.toFixed(4)+'</div>'+bars+
      '<div style="color:#475569">X = number of losing rows. Bars are P(X = i); orange bars show the tail X ≥ k.</div>'+
      '<div style="margin-top:8px;font-size:15px">Chance of '+k+' or more losses: <b style="color:#c2410c;font-size:20px">'+pc(t)+'</b> <span style="color:#64748b">('+t.toFixed(4)+')</span></div>');
    });
  };
  const erf=x=>{const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+0.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t+1.421413741)*t-0.284496736)*t+0.254829592)*t)*Math.exp(-x*x));};
  const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
  const normal=root=>{
    const mu=47.858,sd=25.196,obs=14/48;
    window.labUI(root,'Monthly sales threshold ($K)',0,120,60,x=>{
      const z=(x-mu)/sd,tail=1-Phi(z);
      let h='<b>Monthly sales normal model:</b> μ = $'+mu+'K, σ = $'+sd+'K'+
      '<div style="margin-top:6px">Threshold <b>$'+x+'K</b>: z = ('+x+' − '+mu+') / '+sd+' = <b>'+z.toFixed(2)+'</b></div>'+
      bar('Normal approximation — P(monthly sales > $'+x+'K)',tail,1,'#6366f1',true,pc(tail));
      if(x===60)h+=bar('Observed — 14 of 48 months above $60K',obs,1,'#10b981',false,pc(obs))+
      '<div style="margin-top:6px;color:#334155">At $60K: normal approx <b>'+pc(tail)+'</b> vs observed <b>14/48 = '+pc(obs)+'</b> months above $60K</div>';
      else h+='<div style="margin-top:6px;color:#475569">The observed 14 of 48 months is defined only at $60K. Set the slider to $60K to compare.</div>';
      return box(h);
    });
  };
  const inference=root=>groups(root,[['Non-discounted',66.90,'#2563eb','$66.90'],['Discounted',-6.66,'#dc2626','-$6.66']],'Mean profit per line by discount status');
  const anova=root=>groups(root,[['Furniture',8.70,'#0ea5e9','$8.70'],['Office Supplies',20.33,'#8b5cf6','$20.33'],['Technology',78.75,'#16a34a','$78.75']],'Mean profit per line by product category');
  const risk=root=>groups(root,[['Discount > 20%',96.77,'#dc2626','96.77%'],['Discount ≤ 20%',6.08,'#16a34a','6.08%']],'Loss rate by discount band (% of rows with a loss)',100);
  const reg=root=>groups(root,[['Before interaction',28,'#94a3b8','28.0%'],['After interaction',72.3,'#7c3aed','72.3%']],'Adjusted R² for profit — before vs after interaction',100);
  const forecast=root=>groups(root,[['Jan 2018',49693,'#2563eb','$49,693'],['Feb 2018',41840,'#3b82f6','$41,840'],['Mar 2018',74871,'#6366f1','$74,871'],['Apr 2018',61537,'#0ea5e9','$61,537'],['May 2018',68508,'#8b5cf6','$68,508'],['Jun 2018',65393,'#06b6d4','$65,393']],'Forecast monthly sales — Jan–Jun 2018');
  window.drawAnalysis=function(el,id,step){
    const root=typeof el==='string'?document.getElementById(el):el;
    if(!root)return;
    const k=String(id||'').toLowerCase();
    if(/risk|loss/.test(k))return risk(root);
    if(/anova|categor|product/.test(k))return anova(root);
    if(/reg|r2|r²|interaction|adjust/.test(k))return reg(root);
    if(/fore|month|2018|time|series/.test(k))return forecast(root);
    if(/binom|cutoff|coin|prob/.test(k))return binom(root);
    if(/norm|target|tail|gauss/.test(k))return normal(root);
    return inference(root);
  };
})();
