export function localDay(date=new Date()) {
  return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
}
export function scheduled(day:string) {return new Date(day+"T09:00:00+05:30").toISOString();}
// A 4:3 or landscape photo must retain roughly 1000 × 830 pixels in the cover crop.
export function photoResolutionOK(width:number,height:number) {
  return width>=1000 && height>=830 && Math.min(width,height*1.2)>=1000;
}
export function canPublish(post:{status:string;category:string;confidence:string;auto_eligible:boolean;initial_batch:boolean;media_id:string|null}) {
  if(post.media_id || ["published","publishing","rejected","draft","failed"].includes(post.status)) return false;
  return ["approved","scheduled"].includes(post.status) ||
    (post.status==="pending" && post.category==="news" && post.confidence==="high" && post.auto_eligible && !post.initial_batch);
}
