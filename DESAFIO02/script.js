function mudAba(nome){
    document.querySelectorAll('.aba').forEach(t=>t.classList.remove('active'))
    event.target.classList.add('active')
    document.getElementById('aba-inicio').style.display = nome == 'inicio'?'block':'none'
    document.getElementById('aba-prodotos').style.display = nome == 'prodotos'?'block':'none'
    document.getElementById('aba-sobre').style.display = nome == 'sobre-nos'?'block':'none'
    document.getElementById('aba-contacto').style.display = nome == 'contactos'?'block':'none'
}