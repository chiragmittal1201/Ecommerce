export const getRedirectPathByRole = (role) => {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'customer':
      return '/';
    default:
      return '/';
  }
};
