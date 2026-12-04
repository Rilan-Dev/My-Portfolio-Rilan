let client;
async function query(text,params=[]){
 if(!process.env.DATABASE_URL)throw Error("Storage not configured");
 if(!client){const {neon}=await import("@neondatabase/serverless");client=neon(process.env.DATABASE_URL)}
 return client.query(text,params);
}
export const store={
 async health(){return (await query("SELECT 1 AS ready"))[0]?.ready===1},
 async probe(){return (await query("INSERT INTO portfolio_probe(id,hits) VALUES(1,1) ON CONFLICT(id) DO UPDATE SET hits=portfolio_probe.hits+1,updated_at=now() RETURNING hits")).length===1},
 async read(collection,slug){return (await query('SELECT revision,draft,updated_at AS "updatedAt" FROM portfolio_drafts WHERE collection=$1 AND slug=$2',[collection,slug]))[0]||{revision:0,draft:null}},
 async save(collection,slug,expectedRevision,draft){
  const params=[collection,slug,JSON.stringify(draft)];
  const rows=expectedRevision===0?await query('INSERT INTO portfolio_drafts(collection,slug,revision,draft) VALUES($1,$2,1,$3::jsonb) ON CONFLICT DO NOTHING RETURNING revision,draft,updated_at AS "updatedAt"',params):await query('UPDATE portfolio_drafts SET draft=$3::jsonb,revision=revision+1,updated_at=now() WHERE collection=$1 AND slug=$2 AND revision=$4 RETURNING revision,draft,updated_at AS "updatedAt"',[...params,expectedRevision]);
  if(rows.length)return {saved:true,...rows[0]};
  return {saved:false,revision:(await this.read(collection,slug)).revision};
 },
 async rum(category,m){
  const v=k=>m[k]===undefined?0:m[k],c=k=>m[k]===undefined?0:1;
  const r=await query("INSERT INTO portfolio_rum_daily(category,loads,ttfb_sum,ttfb_count,fcp_sum,fcp_count,lcp_sum,lcp_count,cls_sum,cls_count) VALUES($1,1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(day,category) DO UPDATE SET loads=portfolio_rum_daily.loads+1,ttfb_sum=portfolio_rum_daily.ttfb_sum+EXCLUDED.ttfb_sum,ttfb_count=portfolio_rum_daily.ttfb_count+EXCLUDED.ttfb_count,fcp_sum=portfolio_rum_daily.fcp_sum+EXCLUDED.fcp_sum,fcp_count=portfolio_rum_daily.fcp_count+EXCLUDED.fcp_count,lcp_sum=portfolio_rum_daily.lcp_sum+EXCLUDED.lcp_sum,lcp_count=portfolio_rum_daily.lcp_count+EXCLUDED.lcp_count,cls_sum=portfolio_rum_daily.cls_sum+EXCLUDED.cls_sum,cls_count=portfolio_rum_daily.cls_count+EXCLUDED.cls_count WHERE portfolio_rum_daily.loads<1000 RETURNING loads",[category,v("ttfb"),c("ttfb"),v("fcp"),c("fcp"),v("lcp"),c("lcp"),v("cls"),c("cls")]);
  return r.length===1;
 },
 async metrics(){return query("SELECT category,SUM(loads)::integer AS loads,ROUND(SUM(ttfb_sum)::numeric/NULLIF(SUM(ttfb_count),0),0) AS mean_ttfb_ms,ROUND(SUM(fcp_sum)::numeric/NULLIF(SUM(fcp_count),0),0) AS mean_fcp_ms,ROUND(SUM(lcp_sum)::numeric/NULLIF(SUM(lcp_count),0),0) AS mean_lcp_ms,ROUND(SUM(cls_sum)::numeric/NULLIF(SUM(cls_count),0)/1000,3) AS approximate_mean_cls FROM portfolio_rum_daily WHERE day>=((now() AT TIME ZONE 'UTC')::date-6) AND category<>'synthetic' GROUP BY category ORDER BY category")}
};
