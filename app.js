// Data: local images and prices
const destinations = [
  { id:1, name:"Paris", country:"France", price:799, image:"paris.jpg", desc:"Romantic city, art and cafes." },
  { id:2, name:"London", country:"UK", price:699, image:"london.jpg", desc:"Historic sites, theatres." },
  { id:3, name:"Maldives", country:"Maldives", price:1299, image:"maldives.jpg", desc:"Tropical islands and resorts." },
  { id:4, name:"New York", country:"USA", price:899, image:"newyork.jpg", desc:"City that never sleeps." },
  { id:5, name:"Tokyo", country:"Japan", price:999, image:"tokyo.jpg", desc:"Food, culture, tech." },
  { id:6, name:"Bali", country:"Indonesia", price:599, image:"bali.jpg", desc:"Beaches, rice terraces." },
  { id:7, name:"Sydney", country:"Australia", price:1099, image:"sydney.jpg", desc:"Harbour, beaches." },
  { id:8, name:"Dubai", country:"UAE", price:899, image:"dubai.jpg", desc:"Modern skyline and desert." },
  { id:9, name:"Rome", country:"Italy", price:749, image:"rome.jpg", desc:"Ancient history and food." },
  { id:10, name:"Singapore", country:"Singapore", price:999, image:"singapore.jpg", desc:"City-state, gardens, food." }
];

// Render nav state based on login
(function updateNav(){
  const current = localStorage.getItem('dt_current_user');
  const loginLink = document.getElementById('nav-login');
  const signupLink = document.getElementById('nav-signup');
  const logoutLink = document.getElementById('nav-logout');
  if(!loginLink) return;
  if(current){
    loginLink.style.display='none';
    signupLink.style.display='none';
    logoutLink.style.display='inline-block';
    logoutLink.addEventListener('click', ()=>{ localStorage.removeItem('dt_current_user'); location.href='index.html'; });
  } else {
    loginLink.style.display='inline-block';
    signupLink.style.display='inline-block';
    logoutLink.style.display='none';
  }
})();

// Render cards
const cardsEl = document.getElementById('cards');
const template = document.getElementById('card-template');
function renderCards(list){
  cardsEl.innerHTML='';
  list.forEach(d=>{
    const clone = template.content.cloneNode(true);
    clone.querySelector('.card-img').src = 'images/' + d.image;
    clone.querySelector('.card-img').alt = d.name;
    clone.querySelector('.card-title').textContent = d.name + ', ' + d.country;
    clone.querySelector('.card-country').textContent = d.desc;
    clone.querySelector('.price').textContent = 'From $' + d.price + ' / person';
    const bookBtn = clone.querySelector('.btn-book');
    bookBtn.addEventListener('click', ()=> openBookingModal(d));
    const detailsBtn = clone.querySelector('.btn-details');
    detailsBtn.addEventListener('click', ()=> openDetailsModal(d));
    cardsEl.appendChild(clone);
  });
}
renderCards(destinations);

// Search
document.getElementById('searchBtn').addEventListener('click', ()=>{
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const filtered = destinations.filter(d=> d.name.toLowerCase().includes(q) || d.country.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q));
  renderCards(q ? filtered : destinations);
});
document.getElementById('showAllBtn').addEventListener('click', ()=> { document.getElementById('searchInput').value=''; renderCards(destinations); });

// Modal handling
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
document.getElementById('modal-close').addEventListener('click', ()=> modal.style.display='none');

function openDetailsModal(d){
  modalTitle.textContent = d.name + ' — Details';
  modalBody.innerHTML = `<p>${d.desc}</p><p class="price">From $${d.price} / person</p><p>Country: ${d.country}</p>`;
  modal.style.display='flex';
}

function openBookingModal(d){
  const current = localStorage.getItem('dt_current_user');
  if(!current){
    if(confirm('You need to be logged in to book. Go to login page now?')) location.href='login.html';
    return;
  }
  modalTitle.textContent = 'Book — ' + d.name;
  modalBody.innerHTML = `
    <form id="bookingForm">
      <label>Travel Date: <input type="date" id="bookDate" required></label><br><br>
      <label>Travellers: <input type="number" id="bookTrav" min="1" value="1" required></label><br><br>
      <button type="submit">Confirm Booking</button>
    </form>
  `;
  modal.style.display='flex';
  document.getElementById('bookingForm').addEventListener('submit', function(e){
    e.preventDefault();
    const date = document.getElementById('bookDate').value || 'Flexible';
    const trav = Number(document.getElementById('bookTrav').value) || 1;
    const total = trav * d.price;
    const users = JSON.parse(localStorage.getItem('dt_users')||'{}');
    const userEmail = localStorage.getItem('dt_current_user');
    const userName = users[userEmail] ? users[userEmail].name : userEmail;
    const all = JSON.parse(localStorage.getItem('dt_bookings')||'[]');
    const booking = { id: Date.now(), user: userEmail, userName, destination: d.name, country: d.country, date, travellers: trav, total, image: d.image };
    all.push(booking);
    localStorage.setItem('dt_bookings', JSON.stringify(all));
    alert('Booking confirmed! Total: $' + total);
    modal.style.display='none';
  });
}

// close when clicking outside modal content
window.addEventListener('click', (e)=>{ if(e.target===modal) modal.style.display='none'; });
