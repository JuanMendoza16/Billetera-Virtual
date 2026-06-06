document.addEventListener('DOMContentLoaded', function() {
    const form = document.querySelector('.formulario'); 
    form.addEventListener('submit', function(event) {
        event.preventDefault();
    });
});

const usuarioInput = document.getElementById('usuario');
const aliasInput = document.getElementById('alias');
const contraseñaInput = document.getElementById('contraseña');
const confirmarContraseñaInput = document.getElementById('confirmar-contraseña');
const rolInput = document.getElementById('rol');
const labelAlias = document.querySelector('label[for="alias"]');   
rolInput.addEventListener('change', function() {
    if (rolInput.value === 'admin') {
        aliasInput.style.visibility = 'hidden';
        labelAlias.style.visibility = 'hidden';

    }else{
        aliasInput.style.visibility = 'visible';
        labelAlias.style.visibility = 'visible';
    }
});

