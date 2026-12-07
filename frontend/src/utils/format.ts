export const formatPrice=(price:number)=>`${Number(price||0).toLocaleString("en-US")} MMK`;
export const formatDate=(value:string)=>{const d=new Date(value);return Number.isNaN(d.getTime())?value:d.toLocaleDateString("en-GB");};
