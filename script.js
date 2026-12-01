// Update these settings with confirmed business information.
const business = {
  phone: '', // Example format: +12145550100
  address: '',
  email: '',
  hours: '',
  facebook: '',
  instagram: '',
  reviewsUrl: '',
  speaksSpanish: false,
  quoteEndpoint: '', // Optional Formspree-compatible HTTPS endpoint
  reviews: [] // Add real reviews: { name: 'Name', text: 'Review', rating: 5 }
};
const $ = (selector) => document.querySelector(selector);
$('#year').textContent = new Date().getFullYear();
$('#spanish-banner').hidden = !business.speaksSpanish;
const menu = $('.menu-toggle');
const nav = $('#nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const phone = business.phone.trim().replace(/[^+\d]/g,'');
const address = business.address.trim();
const links = {
  phone: phone ? `tel:${phone}` : '',
  sms: phone ? `sms:${phone}` : '',
  directions: address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : '',
  facebook: business.facebook,
  instagram: business.instagram,
  reviews: business.reviewsUrl
};
document.querySelectorAll('[data-contact]').forEach(link=>{
  const url=links[link.dataset.contact];
  if(url){link.href=url;if(url.startsWith('https://')){link.target='_blank';link.rel='noopener noreferrer';}}
  else{link.setAttribute('aria-disabled','true');link.title='Business information coming soon';}
});
if(phone)$('#business-phone').textContent=business.phone;
if(address){
  $('#business-address').textContent=address;
  const frame=document.createElement('iframe');
  frame.title='EJ Performance shop location';frame.loading='lazy';
  frame.src=`https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
  $('#map').replaceChildren(frame);
}
if(business.hours)$('#business-hours').textContent=business.hours;
if(business.email)$('#business-email').textContent=business.email;
if(business.reviews.length){
  $('#review-empty').hidden=true;
  business.reviews.forEach(review=>{
    const card=document.createElement('article');card.className='tile';
    const stars=document.createElement('div');stars.className='number';
    const rating=Math.max(0,Math.min(5,Math.round(Number(review.rating)||0)));
    stars.textContent='★'.repeat(rating)+'☆'.repeat(5-rating);stars.setAttribute('aria-label',`${rating} out of 5 stars`);
    const text=document.createElement('p');text.textContent=review.text;
    const name=document.createElement('h3');name.textContent=review.name;
    card.append(stars,text,name);$('#review-grid').append(card);
  });
}
const form=$('#quote-form');const status=$('#form-status');
if(business.quoteEndpoint)status.textContent='Submit your details to request a quote.';
else if(business.email)status.textContent='Submitting opens your email app. You must send the email yourself.';
form.addEventListener('submit',async e=>{
  e.preventDefault();const data=new FormData(form);
  if(business.quoteEndpoint){
    const button=form.querySelector('button');button.disabled=true;status.textContent='Sending request…';
    try{const response=await fetch(business.quoteEndpoint,{method:'POST',body:data,headers:{Accept:'application/json'}});
      if(!response.ok)throw new Error('Submission failed');
      status.textContent='Your quote request was submitted.';form.reset();
    }catch{status.textContent='Unable to send your request. Please try again or contact the shop.';}
    finally{button.disabled=false;}
  }else if(business.email){
    const body=Array.from(data.entries()).map(([key,value])=>`${key}: ${value}`).join('\n');
    window.location.href=`mailto:${business.email}?subject=${encodeURIComponent('EJ Performance quote request')}&body=${encodeURIComponent(body)}`;
    status.textContent='Your email app should open. Send the message there to complete your request.';
  }else{status.textContent='Quote delivery is not configured. No request was sent.';}
});
