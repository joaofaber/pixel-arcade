const icons={
 flag:'<path d="M6 2h2v16h5v2h3v2H2v-2h2v-2h2z M8 3h7v2h7v3h-2v2h2v3h-7v-2H8z"/>',
 bomb:'<path fill-rule="evenodd" d="M8 6h6v2h3v2h2v3h2v5h-2v2h-3v2H6v-2H3v-2H1v-5h2v-3h2V8h3z M6 11h5v2H8v3H6z"/><path d="M10 4h4v2h-4z M14 2h4v2h-4z M18 4h2v2h-2z M21 1h2v2h-2z M21 7h2v2h-2z"/>',
 blast:'<path fill-rule="evenodd" d="M10 3h3v4h3V5h2v4h3v2h-3v2h4v3h-5v2h2v3h-3v-2h-3v3h-3v-4H7v2H4v-3h3v-3H2v-3h4V8H4V5h3v3h3z M10 10h3v2h3v2h-3v3h-2v-3H8v-2h2z"/><path d="M1 3h2v2H1z M19 2h2v2h-2z M22 7h2v2h-2z M2 19h2v2H2z M20 19h2v2h-2z M11 12h2v2h-2z"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor">'+icons[name]+'</g></svg>'}
function face(state){
 const eyes=state==='lost'?'<path d="M5 4h2v2h2v2H7V6H5z M9 4h2v2H9v2H7V6z M17 4h2v2h2v2h-2V6h-2z M21 4h2v2h-2v2h-2V6z"/>':'<path d="M7 4h3v4H7z M18 4h3v4h-3z"/>';
 const mouth=state==='lost'?'<path d="M8 16v-3h3v-2h6v2h3v3h-3v-2h-6v2z"/>':'<path d="M7 11h3v3h8v-3h3v3h-3v3h-8v-3H7z"/>';
 $('face').innerHTML='<g fill="currentColor">'+eyes+mouth+'</g>';
}
