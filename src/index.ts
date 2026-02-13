import net from "net";
import { colorize, getClientIp } from "./utils";

const PASSWORD = process.env.TELNET_PASSWORD;

const PORT = 2000;

const clients = new Set<net.Socket>();

const broadcast = (msg: string, excludeSocket?: net.Socket): void => {
  clients.forEach((client) => {
    if (client !== excludeSocket && !client.destroyed) {
      client.write(`\n${msg}\n`);
    }
  });
};

const removeClient = (socket: net.Socket): void => {
  clients.delete(socket);
};

const telnetServer = net.createServer((socket) => {
  let authenticated = false;
  const clientId = getClientIp(socket);

  socket.write(colorize("bright", "welcome to kamielnet :3\n"));
  socket.write(colorize("yellow", "enter the pass: "));

  socket.on("data", (data) => {
    const message = data.toString().trim();

    if (message.toLowerCase() === "exit") {
      // TODO: add ctrl+c support
      socket.write(colorize("magenta", "\nbye <3!\n"));
      removeClient(socket);
      socket.end();
      return;
    }

    if (!authenticated) {
      if (message === PASSWORD) {
        authenticated = true;

        clients.add(socket);

        socket.write(colorize("cyan", "you can type shi ;3\n\n"));
        broadcast(colorize("green", `${clientId} has joined.\n`), socket);
      } else {
        socket.write(
          colorize(
            "dim",
            `ayo u just got leaked\nIP: ${socket.remoteAddress} (${socket.remoteFamily})\n`,
          ),
        );
        removeClient(socket);
        socket.end();
      }
      return;
    }

    broadcast(colorize("blue", `[${clientId}]`) + ` ${message}\n`, socket);
  });

  socket.on("close", () => {
    removeClient(socket);
    if (authenticated) {
      broadcast(colorize("red", `${clientId} has left.\n`), socket);
    }
  });

  socket.on("error", () => removeClient(socket));
});

telnetServer.listen(PORT, () => {
  console.log(`love ayaka at port ${PORT}`);
});
