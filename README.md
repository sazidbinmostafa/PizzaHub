# PizzaHub --- Client

The **PizzaHub Client** is the frontend application for PizzaHub, a
pizza ordering and delivery platform. It allows customers to discover
restaurants and menu items, place and manage orders, and gives vendors
and administrators access to their respective dashboards.

## Live Website

-   **Live application:** [PizzaHub](https://pizza-hub-web.vercel.app/)
-   **Client repository:** [PizzaHub Client](https://github.com/sazidbinmostafa/PizzaHub)
-   **Server repository:** [PizzaHub Sever](https://github.com/sazidbinmostafa/Pizza-Hub-Server)


## Features

### Public

-   Browse approved pizza menu items.
-   View menu item details and restaurant profiles.
-   Explore featured menu items from Premium vendors.
-   View restaurant Premium badges.
-   About and Contact pages.
-   Responsive interface for desktop and mobile.

### Customer

-   Register and sign in.
-   Browse menu items and restaurant profiles.
-   Place orders with delivery details and an optional message.
-   View order history and order status.
-   Cancel orders while they are pending.

### Vendor

-   Manage restaurant profile information.
-   Create, update, activate, deactivate, and delete menu items.
-   View and manage incoming customer orders.
-   Accept or reject pending orders.
-   Access the Premium subscription feature.

### Admin

-   View platform statistics.
-   Search and manage users.
-   Block or unblock users.
-   Review, approve, reject, and manage menu items.
-   View transaction records.

## Technology Stack

-   **Next.js** --- React framework and App Router.
-   **React** --- UI library.
-   **TypeScript** --- type-safe application development.
-   **Tailwind CSS** --- styling.
-   **shadcn/ui** --- reusable UI components.
-   **Better Auth** --- authentication client and session management.
-   **Lucide React** --- icons.
-   **Sonner** --- toast notifications.
-   **Motion** --- animations, where used.

The project may also include supporting packages configured in
`package.json`. Refer to that file for the exact installed dependency
versions.

## Getting Started

### Prerequisites

-   Node.js (LTS recommended).
-   npm.
-   The PizzaHub server running locally or a deployed server URL.

### Installation

Clone the client repository:

``` bash
git clone https://github.com/sazidbinmostafa/PizzaHub
cd PizzaHub
```

Install dependencies:

``` bash
npm install
```

### Environment Variables

Create a `.env.local` file in the client project root:

``` env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Set `NEXT_PUBLIC_API_URL` to your deployed backend URL when using the
production website.

> Never place private API keys or server secrets in `NEXT_PUBLIC_`
> environment variables. Values with this prefix are exposed to the
> browser.

### Run Locally

Start the development server:

``` bash
npm run dev
```

Open <http://localhost:3000>.

### Build for Production

``` bash
npm run build
npm run start
```

## Connecting to the Server

The client communicates with the PizzaHub Express API. Make sure the
server is running and that its CORS configuration allows the client
origin.

-   **Local client:** `http://localhost:3000`
-   **Local API:** `http://localhost:5000` (adjust if your server uses
    another port)

See the [PizzaHub Server
repository](https://github.com/your-username/PizzaHub-server) for
backend setup and environment variables.

## Available Scripts

  Command           Description
  ----------------- ---------------------------------------
  `npm install`     Install project dependencies.
  `npm run dev`     Run the development server.
  `npm run build`   Build the application for production.
  `npm run start`   Run the production build.
  `npm run lint`    Run linting, if configured.

## Related Repository

-   **Backend:** [PizzaHub
    Server](https://github.com/sazidbinmostafa/Pizza-Hub-Server)

