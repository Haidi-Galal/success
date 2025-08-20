// Function to extract query parameters from the URL
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

// Extract user_id from the query string
let id = getQueryParam('user_id');

// Add an event listener to the payment form
const form = document.getElementById('paymentForm');
form.addEventListener('submit', async (event) => {
    event.preventDefault(); // Prevent the default form submission

    // Check if the user_id exists in the URL
    const id = getQueryParam('user_id');
    if (id) {
        console.log(`User ID: ${id}`); // Log the extracted user_id

        // Construct the endpoint URL with the user_id
        const url = `http://localhost:8290/payment/getId/${id}`;

        // Make a GET request to the server
        fetch(url, {
            method: 'GET',
            redirect: 'manual'  // Handle the redirect manually
        })
        .then(response => {
            if (response.redirected) {
                console.log('Redirected to:', response.url); // Log the redirected URL

                // Perform the redirection manually
                window.location.href = response.url;  // Redirect to the new URL
            } else {
                console.log('Request URL:', url);
                console.log('Response:', response);
            }
            return response.text();
        })
        .then(data => {
            console.log('Response Body:', data); // Log the body for debugging (optional)
        })
        .catch(error => {
            console.error('Fetch error:', error);
        });
    }
});

// Fetching the data for the refund list
let data = [];
let cartona = "";
let body = document.getElementById('body');
let table = document.getElementById('table');
let url = `http://localhost:5118/api/User/GetRefundsById/${id}`;

// Fetch function to get refund data
async function getData() {
    console.log(id);
    const response = await fetch(url, { method: 'GET' });
    data = await response.json();
    console.log(data);
}

// Function to display the refund data in a table
async function displayData() {
    await getData();

    if (data.length > 0) {
        console.log("Data loaded...");
        for (let i = 0; i < data.length; i++) {
            if (data[i].status === 'Refund') {
                cartona += `
                    <tr role="button" data-id="${i}" class="data-row">
                        <th scope="row">${i + 1}</th>
                        <td>${data[i].merchant_reference}</td>
                        <td>${data[i].amount}</td>
                        <td>${data[i].currency}</td>
                        <td>${data[i].status}</td>
                        <td>Already Refunded</td>
                    </tr>`;
            } else {
                cartona += `
                    <tr role="button" data-id="${i}" class="data-row">
                        <th scope="row">${i + 1}</th>
                        <td>${data[i].merchant_reference}</td>
                        <td>${data[i].amount}</td>
                        <td>${data[i].currency}</td>
                        <td>${data[i].status}</td>
                        <td><button class="btn btn-secondary">Refund</button></td>
                    </tr>`;
            }
        }

        body.innerHTML = cartona;
        console.log(cartona);
        table.classList.remove('d-none');

        // Attach event listeners to each row
        const rows = document.querySelectorAll('.data-row');
        rows.forEach(row => {
            row.addEventListener('click', async function() {
                const rowId = this.getAttribute('data-id');
                console.log(`Clicked row ID: ${rowId}`);
                
                const rowData = data[rowId];
                console.log(rowData);

                // Send the row data to the refund endpoint
                try {
                    const response = await fetch('http://localhost:8290/refund/refund', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(rowData),
                    });

                    console.log(response);

                    // If the response status is 302 (redirect), handle the redirection
                    if (response.status === 302) {
                        // Get the 'Location' header from the response for redirection
                        const redirectUrl = response.headers.get('Location');
                        if (redirectUrl) {
                            console.log('Redirecting to:', redirectUrl);
                            window.location.href = redirectUrl;  // Perform the redirection
                        } else {
                            console.error('No Location header found for 302 redirect.');
                        }
                    } else if (response.ok) {
                        const responseData = await response.json();
                        console.log('Refund Successful:', responseData);

                        // Optionally, perform other success logic here
                        window.location.href = 'http://127.0.0.1:5500/success/refund.html';  // Redirect after success
                    } else {
                        const errorData = await response.json();
                        console.error('Error:', errorData);
                        // alert(`Refund failed: ${errorData.message}`);
                    }
                } catch (error) {
                    console.error('Network Error:', error);
                    // alert('An error occurred while processing the refund.');
                }
            });
        });
    } else {
        table.classList.add('d-none');
    }
}

// Initialize the displayData function to load data into the table
displayData();
