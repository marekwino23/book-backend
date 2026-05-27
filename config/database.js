//create mysql connection pool
const mysql = require('mysql');
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    connectionLimit: 100,
    debug: false,
    max_allowed_packet:"500M",
    password: process.env.DB_PASS,
    database: process.env.DB_DBNAME,
  })


  db.getConnection((err, connection) => {
    if (err) {
      console.log('Error while connecting ', err)
      connection()
    } else {
      if (connection) connection.release()
      console.log('Database Connected Successfully!')
    }
  })
  
//   db.on('connection', function (connection) {
//     console.log('Database connected',connection);
  
//     connection.on('error', function (err) {
//       console.error(new Date(), 'MySQL error', err.code);
//       connection.on
//     });
//     connection.on('close', function (err) {
//       console.error(new Date(), 'MySQL close', err);
//     });
//   });
  module.exports = db;