const i=(r,t="INR",n="en-IN")=>typeof r!="number"||isNaN(r)?r:new Intl.NumberFormat(n,{style:"currency",currency:t,minimumFractionDigits:0,maximumFractionDigits:2}).format(r);export{i as f};
