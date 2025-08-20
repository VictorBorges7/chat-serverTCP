// Importa o módulo 'net' do Node.js, que permite criar servidores TCP.
// Diferente de HTTP, aqui trabalhamos com comunicação de baixo nível (texto cru).
var net = require('net');
var sockets = []; // Array que guarda todos os clientes conectados (sockets).
var port = 8000; // Porta onde o servidor vai escutar novas conexões.
var guestId = 0; // Contador para gerar nomes automáticos para cada cliente.

// Cria o servidor TCP.
// Essa função é chamada toda vez que um cliente se conecta.
var server = net.createServer(function(socket){
    // Cada cliente que entra recebe um ID incremental.
    guestId++;
    socket.nickname = "Guest" + guestId;
    var clientName = socket.nickname;
    sockets.push(socket); // Armazena o cliente no array de sockets.
    console.log(clientName + ' joined this chat.'); // Mostra no terminal do servidor que um cliente entrou.
    socket.write("Welcome to telnet chat!\n"); // Manda mensagem de boas-vindas só para o cliente que conectou.
    broadcast(clientName, clientName + ' Joined this chat.\n'); // Avisa os outros clientes que alguém entrou no chat.

    // Quando o cliente manda dados (evento 'data').
    socket.on('data', function(data) {
        const msg = data.toString().trim(); // Converte os bytes recebidos em string e remove espaços/quebras de linha extras.
        if (msg.length > 0) { // Só processa se a mensagem não estiver vazia.
            var message = clientName + '> ' + msg + '\n'; // Monta a mensagem no formato "GuestX> mensagem".
            broadcast(clientName, message); // Envia a mensagem para todos os outros clientes.
            process.stdout.write(message); // Mostra a mensagem no terminal do servidor.
        }
    });

    // Quando o cliente desconecta (evento 'end').
    socket.on('end', function(){
        var message = clientName + ' Left this chat,\n';
        process.stdout.write(message);
        removeSocket(socket); // Remove o cliente da lista de sockets.
        broadcast(clientName, message); // Avisa os outros que ele saiu.
    });
    // Quando ocorre algum erro no socket do cliente.
    socket.on('error', function(error){
        console.log('Socket got problems: ', error.message);
    });
});


// Função que envia mensagens para todos os clientes, menos o remetente.
function broadcast(from, message){
    if (sockets.length === 0){
        process.stdout.write('Everyone left the chat');
        return;
    }

    sockets.forEach(function(socket){
        if(socket.nickname === from) return; // não envia para quem escreveu
        socket.write(message); // envia para os outros
    });
};

// Função para remover um cliente do array de sockets.
function removeSocket(socket){
    sockets.splice(sockets.indexOf(socket), 1);
};

// Caso o servidor em si dê algum erro.
server.on('error', function(error){
    console.log("So we got problems!", error.message);
});

// Coloca o servidor para escutar na porta definida.
server.listen(port, function(){
    console.log("Server listening at http://localhost:" + port);
});
