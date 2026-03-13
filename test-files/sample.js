// Test file with various issues

// Syntax error - unclosed string
const message = "Hello World";

// Security issue - eval
const userInput = "alert('xss')";
eval(userInput);

// Logic bug - loose equality
if (userInput == null) {
  console.log("null check");
}

// SQL injection
const query = "SELECT * FROM users WHERE id = " + userInput;

// Hardcoded secret
const API_KEY = "sk-1234567890abcdef";
