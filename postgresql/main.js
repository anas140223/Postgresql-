const express = require('express')
const {query, pool} = require('./db.js')

const app = express()
app.use(express.json())
app.post('/register', async(req, res)=>{
  const {username , email, password} = req.body
  if(!username && !email && !password){
    res.status(401).json('please fill the credential then move further')
  }
  try {
    const user = await pool.query(`INSERT INTO users(username, email, password) VALUES ($1, $2, $3) RETURNING *`, [username, email, password]);
    res.status(201).json(user.rows[0])
  } catch (error) {
    console.error('Database Registration Error:', error.stack);
        
        // Check for PostgreSQL Unique Constraint Violation code (23505)
        if (error.code === '23505') {
            return res.status(409).json("Registration failed: That username or email is already taken.");
        }

        // Use 500 for generic server/database errors, not 401 (Unauthorized)
        res.status(500).json("Registration failed due to a server issue.");

  }
})
app.get('/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT id, username, email, password FROM users ORDER BY id ASC');
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error fetching all users:', err.stack);
        res.status(500).send({ message: 'Internal Server Error during fetch operation.' });
    }
});
app.get('/user/:id', async (req, res) => {
  // CORRECTION 1: Correctly extract the 'id' value from the req.params object.
  // req.params is an object { id: 'value' }, so we destructure the object.
  const { id } = req.params;

  try {
    // CORRECTION 2: Removed 'password' from the SELECT list for security.
    // Never expose password hashes to the client.
    const user = await pool.query(
      `SELECT id, username, email FROM users WHERE id = $1`,
      [id]
    );

    const userData = user.rows[0];

    // CORRECTION 3: Check if a user was actually found.
    if (!userData) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Success: Send the user data (without password)
    res.status(200).json(userData);

  } catch (error) {
    console.error('Database query error:', error);

    // CORRECTION 4: Send an error response back to the client if the database fails.
    res.status(500).json({ message: 'Internal server error.' });
  }
});

app.delete('/delete/:id', async (req,res)=>{
  const { id } = req.params;
  try{

  const user = await pool.query(`DELETE FROM users WHERE id = $1 RETURNING id`, [id])
    res.status(200).json(`${id} user is deleted from the database`)
  }
  catch(error){
    console.log(error)
  }

})
app.put('/update/:id', async (req,res)=>{
  const { id } = req.params
  const { username, email, password} = req.body
  const field = []
  const value =[]
  let queryindex =1
  if(username){
    field.push(`username= $${queryindex++}`);
    value.push(username)
  }
  if(email){
    field.push(`email=$${queryindex++}`)
    value.push(email)
  }
  if(password){
    field.push(`password = $${queryindex++}`)
  }
  if (field.length === 0) {
        return res.status(400).send({ message: 'No fields provided for update.' });
    }
  value.push(id); // Add ID for the WHERE clause (it will be $queryIndex)

    const query = `UPDATE users SET ${field.join(', ')} WHERE id = $${queryindex} RETURNING *`;

    try {
        const result = await pool.query(query, value);
        if (result.rows.length === 0) {
            return res.status(404).send({ message: 'User not found for update.' });
        }
        res.status(200).json(result.rows[0]);
    } catch (err) {
        // Handle unique constraint violation for email
        if (err.code === '23505') {
            return res.status(409).json({ message: 'Email update failed: User with this email already exists.' });
        }
        console.error('Error updating user:', err.stack);
        res.status(500).send({ message: 'Internal Server Error during user update.' });
    }

})
  app.listen(4000, ()=> {console.log('server is connected')})
