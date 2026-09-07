import { gql } from "@apollo/client";

export const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      title
      thumbnail {
        mediaUrl
      }
      products {
        id
      }
    }
  }
`;

export const GET_PRODUCTS = gql`
  query GetProducts {
    products {
      id
      parentId
      title
      subtitle
      description
      price
      effectivePrice
      thumbnail {
        id
        mediaUrl
        filePath
      }
      media {
        id
        mediaUrl
        filePath
      }
      prices {
        price
        pricingType {
          type
        }
      }
      categories {
        id
        title
      }
      children {
        id
        parentId
        title
        subtitle
        description
        price
        effectivePrice
        prices {
          price
          pricingType {
            type
          }
        }
        thumbnail {
          id
          mediaUrl
          filePath
        }
        media {
          id
          mediaUrl
          filePath
        }
      }
    }
  }
`;

export const GET_PRODUCT = gql`
  query GetProduct($id: UUID!) {
    product(id: $id) {
      id
      parentId
      title
      subtitle
      description
      price
      effectivePrice
      thumbnail {
        id
        mediaUrl
        filePath
      }
      media {
        id
        mediaUrl
        filePath
      }
      prices {
        price
        pricingType {
          type
        }
      }
      categories {
        id
        title
      }
      children {
        id
        parentId
        title
        subtitle
        description
        price
        effectivePrice
        prices {
          price
          pricingType {
            type
          }
        }
        thumbnail {
          id
          mediaUrl
          filePath
        }
        media {
          id
          mediaUrl
          filePath
        }
      }
    }
  }
`;

// AUTH OPERATIONS
export const SEND_OTP = gql`
  mutation SendOtp($mobilenumber: String!) {
    sendOtp(mobilenumber: $mobilenumber) {
      success
      message
      
    }
  }
`;

export const LOGIN_WITH_OTP = gql`
  mutation LoginWithOtp($mobilenumber: String!, $otp: String!) {
    loginWithOtp(mobilenumber: $mobilenumber, otp: $otp) {
      tokens {
        accessToken
        refreshToken
        tokenType
      }
      user {
        id
        name
        mobilenumber
        email
      }
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
      id
      name
      mobilenumber
      email
    }
  }
`;

export const UPDATE_ME = gql`
  mutation UpdateMe($input: UpdateUserInput!) {
    updateMe(input: $input) {
      id
      name
      mobilenumber
      email
    }
  }
`;


// CART OPERATIONS
export const GET_MY_CART = gql`
  query GetMyCart {
    myCart {
      id
      deliveryFee
      items {
        id
        quantity
        product {
          id
          title
          subtitle
          price
          effectivePrice
          prices {
            price
            pricingType {
              type
            }
          }
          thumbnail {
            mediaUrl
          }
        }
      }
      billSummary {
        itemTotal
        discountApplied
        deliveryFee
        tax
        grandTotal
      }
    }
  }
`;

export const ADD_TO_CART = gql`
  mutation AddToCart($productId: UUID!, $quantity: Int!) {
    addToCart(productId: $productId, quantity: $quantity) {
      id
      items {
        id
        quantity
      }
      billSummary {
        grandTotal
      }
    }
  }
`;

export const REMOVE_FROM_CART = gql`
  mutation RemoveFromCart($productId: UUID!) {
    removeFromCart(productId: $productId) {
      id
      items {
        id
      }
      billSummary {
        grandTotal
      }
    }
  }
`;

export const UPDATE_CART_ITEM = gql`
  mutation UpdateCartItem($productId: UUID!, $quantity: Int!) {
    updateCartItem(productId: $productId, quantity: $quantity) {
      id
      items {
        id
        quantity
      }
      billSummary {
        grandTotal
      }
    }
  }
`;

export const APPLY_COUPON_TO_CART = gql`
  mutation ApplyCouponToCart($code: String!) {
    applyCouponToCart(code: $code) {
      id
      billSummary {
        discountApplied
        grandTotal
      }
    }
  }
`;

// ADDRESS OPERATIONS
export const GET_MY_ADDRESSES = gql`
  query GetMyAddresses {
    myAddresses {
      id
      customerName
      phoneNumber
      addressLine1
      addressLine2
      district
      state
      pincode
      isPrimary
    }
  }
`;

export const CREATE_USER_ADDRESS = gql`
  mutation CreateUserAddress($input: CreateUserAddressInput!) {
    createUserAddress(input: $input) {
      id
      customerName
      phoneNumber
      addressLine1
      addressLine2
      district
      state
      pincode
      isPrimary
      latLong
      landmark
      thirdPartyAppAddress
    }
  }
`;

export const UPDATE_USER_ADDRESS = gql`
  mutation UpdateUserAddress($id: UUID!, $input: UpdateUserAddressInput!) {
    updateUserAddress(id: $id, input: $input) {
      id
      customerName
      phoneNumber
      addressLine1
      addressLine2
      district
      state
      pincode
      isPrimary
      latLong
      landmark
      thirdPartyAppAddress
    }
  }
`;

export const DELETE_USER_ADDRESS = gql`
  mutation DeleteUserAddress($id: UUID!) {
    deleteUserAddress(id: $id)
  }
`;


// CHECKOUT & ONLINE PAYMENTS
export const CHECKOUT_CART = gql`
  mutation CheckoutCart($paymentMethod: String!) {
    checkoutCart(paymentMethod: $paymentMethod) {
      id
      orderStatus
      grandTotal
    }
  }
`;

export const CLEAR_CART = gql`
  mutation ClearCart {
    clearCart {
      id
    }
  }
`;


export const INITIATE_CART_PAYMENT = gql`
  mutation InitiateCartPayment {
    initiateCartPayment {
      key
      amount
      currency
      name
      orderId
      paymentId
    }
  }
`;


export const INITIATE_ONLINE_PAYMENT = gql`
  mutation InitiateOnlinePayment($orderId: UUID!) {
    initiateOnlinePayment(orderId: $orderId) {
      key
      amount
      currency
      name
      orderId
      paymentId
    }
  }
`;

export const RECORD_PAYMENT = gql`
  mutation RecordPayment($orderId: UUID!, $amount: Float!, $paymentMethod: String!, $transactionReference: String, $status: String!) {
    recordPayment(orderId: $orderId, amount: $amount, paymentMethod: $paymentMethod, transactionReference: $transactionReference, status: $status) {
      id
      amount
      status
    }
  }
`;

export const VERIFY_CART_PAYMENT = gql`
  mutation VerifyCartPayment($paymentId: String!, $signature: String!, $razorpayOrderId: String!) {
    verifyCartPayment(paymentId: $paymentId, signature: $signature, razorpayOrderId: $razorpayOrderId) {
      id
      orderStatus
      paymentStatus
      grandTotal
    }
  }
`;

export const VERIFY_ONLINE_PAYMENT = gql`
  mutation VerifyOnlinePayment($orderId: UUID!, $paymentId: String!, $signature: String!) {
    verifyOnlinePayment(orderId: $orderId, paymentId: $paymentId, signature: $signature) {
      id
      orderStatus
      paymentStatus
    }
  }
`;

export const GET_MY_ORDERS = gql`
  query GetMyOrders {
    myOrders {
      id
      orderStatus
      paymentStatus
      itemTotal
      deliveryFee
      grandTotal
      createdAt
      items {
        id
        quantity
        unitPrice
        subtotal
        product {
          id
          title
          thumbnail {
            mediaUrl
          }
        }
      }
      deliveryAddress {
        customerName
        phoneNumber
        addressLine1
        addressLine2
        district
        state
        pincode
      }
    }
  }
`;

export const GET_ORDER_BY_ID = gql`
  query GetOrderById($id: UUID!) {
    order(id: $id) {
      id
      orderStatus
      paymentStatus
      itemTotal
      deliveryFee
      grandTotal
      createdAt
      items {
        id
        quantity
        unitPrice
        subtotal
        product {
          id
          title
          thumbnail {
            mediaUrl
          }
        }
      }
      deliveryAddress {
        customerName
        phoneNumber
        addressLine1
        addressLine2
        district
        state
        pincode
      }
      payments {
        id
        paymentMethod
        status
      }
    }
  }
`;

export const UPDATE_ORDER_DELIVERY_STATUS = gql`
  mutation UpdateOrderDeliveryStatus($orderId: UUID!, $status: String!) {
    updateOrderDeliveryStatus(orderId: $orderId, status: $status) {
      id
      orderStatus
      paymentStatus
    }
  }
`;
