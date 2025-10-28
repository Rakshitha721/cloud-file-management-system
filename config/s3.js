const AWS = require("aws-sdk");

// fallback for local mode when AWS keys aren’t provided
const isLocalMode = !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY;

let s3 = null;

if (!isLocalMode) {
  // actual AWS connection
  s3 = new AWS.S3({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION,
  });
} else {
  console.log(" AWS credentials missing — running in LOCAL mode.");
}

module.exports = { s3, isLocalMode };
