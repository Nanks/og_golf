const functions = require('firebase-functions');
 const admin = require('firebase-admin');
 admin.initializeApp();

exports.returnData = functions.https.onCall((data) => {
 return {data: data.uid}
});