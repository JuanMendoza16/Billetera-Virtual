const jwtToken = "PEGA_AQUI_EL_TOKEN_JWT_DE_ANA"; 
const URL = "http://localhost:3000/api/billetera/transferir";

async function enviarTransferencia(id) {
    try {
        const response = await fetch(URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${jwtToken}`
            },
            body: JSON.stringify({
                destinoIdentificador: "bruno@test.com", // o el username de bruno
                monto: 100
            })
        });
        const data = await response.json();
        console.log(`[Envío #${id}] Status: ${response.status} | Res:`, data);
    } catch (error) {
        console.error(`[Envío #${id}] Error de red:`, error.message);
    }
}

async function ejecutarTestConcurrente() {
    console.log("🔥 Disparando 10 transferencias simultáneas de 100 créditos cada una...");
    
    // Mapeamos 10 promesas para que se ejecuten en paralelo inmediatamente
    const promesas = [];
    for (let i = 1; i <= 10; i++) {
        promesas.push(enviarTransferencia(i));
    }
    
    // Promise.all las ejecuta al unísono
    await Promise.all(promesas);
    console.log("🏁 Test finalizado. Verificar saldos finales en la base de datos.");
}

ejecutarTestConcurrente();
