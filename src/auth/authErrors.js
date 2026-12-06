// Turns Firebase error codes into short, clear messages.
export function getAuthErrorMessage(error) {
  switch (error?.code) {
    case 'auth/email-already-in-use':
      return 'This email already has an account. Try logging in.'
    case 'auth/invalid-email':
      return 'This email address is not valid.'
    case 'auth/weak-password':
      return 'This password is too weak. Use a stronger one.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email or password is wrong. Check and try again.'
    case 'auth/too-many-requests':
      return 'Too many tries. Wait a few minutes and try again.'
    case 'auth/network-request-failed':
      return 'No internet connection. Check your network.'
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is off. Turn it on in Firebase Console.'
    default:
      return 'Something went wrong. Please try again.'
  }
}
