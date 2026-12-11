import { Server } from './server';

let server = new Server().app;//when the class wil be call call then contructor will run automatically and all the methods will be called automatically
let port = process.env.port;

server.listen(port, () => {
    console.log(`Server is running at port ${port}`);
});



