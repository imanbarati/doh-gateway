# Test plan

## Worker endpoint

After deploying, test the HTTPS route:

- GET request with a base64url-encoded DNS wire query
- POST request with `application/dns-message`
- Invalid route returns 404
- Invalid method returns 405
- Invalid content type returns 415
- Malformed/oversized message returns 400

## Censorship and network availability

The project maintainer must run endpoint tests from networks in Iran to establish real-world reachability. Test independently on multiple ISPs, compare timeouts and TLS errors, and record timestamp, ISP, network type (mobile/fixed), and test result. Avoid publishing sensitive tester information.

An outside-Iran test is not evidence that censorship circumvention works in Iran.
