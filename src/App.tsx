import { createBrowserRouter } from "react-router-dom";
import { Home } from "./pages/home";
import { Login } from "./pages/login";
import { ProductInfo } from "./pages/productInfo";
import { Favorites } from "./pages/favorites";
import { PostedProducts } from "./pages/postedProducts";
import { AuthCallback } from "./pages/auth/Callback";
import { RegisterProduct } from "./pages/RegisterProduct";
import { PrivateRoute } from "./components/PrivateRoute";
import { EditProduct } from "./pages/editProduct";
import { SearchResponse } from "./pages/searchResponse";
import { SellerProducts } from "./pages/sellerProducts";
import { Dashboard } from "./pages/dashboard";

export const router = createBrowserRouter([
  //Private Routes
  {
    element: <PrivateRoute/>,
    children: [
      {
        path: "/favorites",
        element: <Favorites/>
      },
      {
        element: <PrivateRoute adminOnly/>,
        children: [
          {
            path: "/postedProducts",
            element: <PostedProducts/>
          },
          {
            path: "/registerProduct",
            element: <RegisterProduct/>
          },
          {
            path: "/dashboard",
            element: <Dashboard/>
          },
          {
            path: "/editProduct/:productId",
            element: <EditProduct/>
          }
        ]
      }
    ]
  },

  //Public Routes
  {
    path: "/",
    element: <Home/>
  },
  {
    path: "/login",
    element: <Login/>
  },
  {
    path: "/productInfo/:productId",
    element: <ProductInfo/>
  },
  {
    path: "/sellerProducts/:userId",
    element: <SellerProducts/>
  },
  {
    path: "/auth/callback",
    element: <AuthCallback/>
  },
  {
    path: "/searchResponse",
    element: <SearchResponse/>
  },
  {
    path: "*",
    element:<Home/>
  }
  
])