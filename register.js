async function register() {
  const data = {
    email: "sm2288@srmist.edu.in",
    name: "Sanchita Maharana",
    mobileNo: "8919615810",
    githubUsername: "Sanchita1805",
    rollNo: "RA2311056010037",
    accessCode: "QkbpxH"
  };

  const res = await fetch("http://20.207.122.201/evaluation-service/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await res.json();
  console.log("STATUS:", res.status);
  console.log("RESPONSE:", result);
}

register();