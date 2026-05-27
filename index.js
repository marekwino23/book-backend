require("dotenv").config();
var PORT = process.env.PORT || 4000

const express = require("express")
const cors = require("cors")
const cookieParser = require("cookie-parser")
const bodyParser = require("body-parser")
const app = express()
const db = require("./config/database")

// let papSession = null;

const white_list = [
  "http://localhost:3000",
]

const corsOptions = {
  origin: function (origin, callback) {
    if (white_list.includes(process.env.ORIGIN)) {
      callback(null, true)
    } else {
      console.error("error", process.env.ORIGIN, process.env.NODE_ENV)
      callback(new Error(`Origin ${process.env.ORIGIN} not allowed by cors`))
    }
  },
  methods: ["GET", "POST", "DELETE", "PATCH", "OPTIONS"],
  credentials: true,
}

app.use(cors(corsOptions))

app.use(cookieParser())

app.use(bodyParser.json({limit: "10mb"}))
app.use(bodyParser.urlencoded({extended: true, limit: "10mb"}))

app.get("/", (req, res) => {
  res.writeHeader(200, {"Content-Type": "text/html"})
  res.write(
    "<html><body><h1>Welcome API</h1><ul><li>Register</li></ul></body></html>"
  )
  res.end()
})

app.use(express.json())

app.post("/add-book", async (req, res) => {
  const title = req.body.title
  const author = req.body.author
  const isbn = req.body.isbn
  const pages = req.body.number_of_pages
  const rating = req.body.rating

  try {
    db.query(
      `INSERT INTO books(title, author, isbn, number_of_pages, rating) Values(?, ?, ?, ?, ?)`,
      [
        title,
        author,
        isbn,
        pages,
        rating
      ],
      function (error, results, fields) {
        console.log("db login :", error, results, fields)
        if (error)
          return res.status(400).json({status: "failed", statusCode: 400})
        res.status(200).json({status: "success", statusCode: 200})
      }
    )
  } catch (error) {
    res.status(500).json({error: `something went wrong: ${error.message}`})
  }
})

app.get("/books", function (req, res) {
  const search = req.query.search || "";
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  const offset = (page - 1) * limit;

  const searchQuery = `%${search}%`;

  db.query(
    `
    SELECT *
    FROM books
    WHERE title LIKE ? OR author LIKE ?
    ORDER BY id DESC
    LIMIT ? OFFSET ?
    `,
    [searchQuery, searchQuery, limit, offset],
    function (err, result) {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: true });
      }

     res.status(200).json({
  data: result,
  page,
  totalPages: Math.ceil(result / limit),
});
    }
  );
});

app.listen(PORT, () => {
  console.log(`listen on port ${PORT}`)
})

module.exports = app
