import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import PublicLayout from '../layouts/PublicLayout';
import CustomerLayout from '../layouts/CustomerLayout';
import RestaurantLayout from '../layouts/RestaurantLayout';
import DeliveryLayout from '../layouts/DeliveryLayout';
import AdminLayout from '../layouts/AdminLayout';
import { ROLES } from '../utils/constants';

// Public Pages
const HomePage = lazy(() => import('../pages/public/HomePage'));
const AboutPage = lazy(() => import('../pages/public/AboutPage'));
const ContactPage = lazy(() => import('../pages/public/ContactPage'));
const RestaurantListPage = lazy(() => import('../pages/public/RestaurantListPage'));
const RestaurantDetailPage = lazy(() => import('../pages/public/RestaurantDetailPage'));
const FoodDetailPage = lazy(() => import('../pages/public/FoodDetailPage'));
const LoginPage = lazy(() => import('../pages/public/LoginPage'));
const RegisterPage = lazy(() => import('../pages/public/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/public/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/public/ResetPasswordPage'));
const PrivacyPolicyPage = lazy(() => import('../pages/public/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('../pages/public/TermsPage'));
const UnauthorizedPage = lazy(() =>
  import('../pages/public/StatusErrorPages').then((m) => ({ default: m.UnauthorizedPage }))
);
const ForbiddenPage = lazy(() =>
  import('../pages/public/StatusErrorPages').then((m) => ({ default: m.ForbiddenPage }))
);
const NotFoundPage = lazy(() =>
  import('../pages/public/StatusErrorPages').then((m) => ({ default: m.NotFoundPage }))
);

// Customer Pages
const CustomerDashboardPage = lazy(() => import('../pages/customer/CustomerDashboardPage'));
const CustomerMenuPage = lazy(() => import('../pages/customer/CustomerMenuPage'));
const CartPage = lazy(() => import('../pages/customer/CartPage'));
const CheckoutPage = lazy(() => import('../pages/customer/CheckoutPage'));
const PaymentPage = lazy(() => import('../pages/customer/PaymentPage'));
const OrderConfirmationPage = lazy(() => import('../pages/customer/OrderConfirmationPage'));
const MyOrdersPage = lazy(() => import('../pages/customer/MyOrdersPage'));
const OrderDetailsPage = lazy(() => import('../pages/customer/OrderDetailsPage'));
const LiveOrderTrackingPage = lazy(() => import('../pages/customer/LiveOrderTrackingPage'));
const ProfilePage = lazy(() => import('../pages/customer/ProfilePage'));
const ManageAddressesPage = lazy(() => import('../pages/customer/ManageAddressesPage'));
const MyReviewsPage = lazy(() => import('../pages/customer/MyReviewsPage'));
const NotificationsPage = lazy(() => import('../pages/customer/NotificationsPage'));
const FavoritesPage = lazy(() => import('../pages/customer/FavoritesPage'));

// Restaurant Pages
const RestaurantRegisterPage = lazy(() => import('../pages/restaurant/RestaurantRegisterPage'));
const RestaurantDashboardPage = lazy(() => import('../pages/restaurant/RestaurantDashboardPage'));
const RestaurantProfilePage = lazy(() => import('../pages/restaurant/RestaurantProfilePage'));
const ManageFoodItemsPage = lazy(() => import('../pages/restaurant/ManageFoodItemsPage'));
const FoodItemFormPage = lazy(() => import('../pages/restaurant/FoodItemFormPage'));
const FoodCategoriesPage = lazy(() => import('../pages/restaurant/FoodCategoriesPage'));
const ManageOrdersPage = lazy(() => import('../pages/restaurant/ManageOrdersPage'));
const RestaurantOrderDetailsPage = lazy(() => import('../pages/restaurant/RestaurantOrderDetailsPage'));
const SalesReportsPage = lazy(() => import('../pages/restaurant/SalesReportsPage'));
const RestaurantEarningsPage = lazy(() => import('../pages/restaurant/RestaurantEarningsPage'));
const RestaurantReviewsPage = lazy(() => import('../pages/restaurant/RestaurantReviewsPage'));
const RestaurantSettingsPage = lazy(() => import('../pages/restaurant/RestaurantSettingsPage'));

// Delivery Pages
const DeliveryRegisterPage = lazy(() => import('../pages/delivery/DeliveryRegisterPage'));
const DeliveryDashboardPage = lazy(() => import('../pages/delivery/DeliveryDashboardPage'));
const AvailableOrdersPage = lazy(() => import('../pages/delivery/AvailableOrdersPage'));
const AssignedDeliveriesPage = lazy(() => import('../pages/delivery/AssignedDeliveriesPage'));
const DeliveryDetailsPage = lazy(() => import('../pages/delivery/DeliveryDetailsPage'));
const PickupInfoPage = lazy(() =>
  import('../pages/delivery/DeliverySubViews').then((m) => ({ default: m.PickupInfoPage }))
);
const CustomerInfoPage = lazy(() =>
  import('../pages/delivery/DeliverySubViews').then((m) => ({ default: m.CustomerInfoPage }))
);
const NavigationMapPage = lazy(() =>
  import('../pages/delivery/DeliverySubViews').then((m) => ({ default: m.NavigationMapPage }))
);
const DeliveryHistoryPage = lazy(() => import('../pages/delivery/DeliveryHistoryPage'));
const DeliveryEarningsPage = lazy(() => import('../pages/delivery/DeliveryEarningsPage'));
const DeliveryProfilePage = lazy(() => import('../pages/delivery/DeliveryProfilePage'));
const DeliverySettingsPage = lazy(() => import('../pages/delivery/DeliverySettingsPage'));

// Admin Pages
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));
const ManageCustomersPage = lazy(() =>
  import('../pages/admin/AdminEntitiesPages').then((m) => ({ default: m.ManageCustomersPage }))
);
const ManageRestaurantsPage = lazy(() =>
  import('../pages/admin/AdminEntitiesPages').then((m) => ({ default: m.ManageRestaurantsPage }))
);
const ManageDeliveryPartnersPage = lazy(() =>
  import('../pages/admin/AdminEntitiesPages').then((m) => ({ default: m.ManageDeliveryPartnersPage }))
);
const AdminOrdersPage = lazy(() =>
  import('../pages/admin/AdminOrdersPages').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminOrderDetailsPage = lazy(() =>
  import('../pages/admin/AdminOrdersPages').then((m) => ({ default: m.AdminOrderDetailsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('../pages/admin/AdminCatalogMarketingPages').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminCuisinesPage = lazy(() =>
  import('../pages/admin/AdminCatalogMarketingPages').then((m) => ({ default: m.AdminCuisinesPage }))
);
const AdminCouponsPage = lazy(() =>
  import('../pages/admin/AdminCatalogMarketingPages').then((m) => ({ default: m.AdminCouponsPage }))
);
const AdminOffersPage = lazy(() =>
  import('../pages/admin/AdminCatalogMarketingPages').then((m) => ({ default: m.AdminOffersPage }))
);
const AdminPaymentsPage = lazy(() =>
  import('../pages/admin/AdminFinancePages').then((m) => ({ default: m.AdminPaymentsPage }))
);
const AdminRefundsPage = lazy(() =>
  import('../pages/admin/AdminFinancePages').then((m) => ({ default: m.AdminRefundsPage }))
);
const AdminSettlementsPage = lazy(() =>
  import('../pages/admin/AdminFinancePages').then((m) => ({ default: m.AdminSettlementsPage }))
);
const AdminReviewsPage = lazy(() =>
  import('../pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminReviewsPage }))
);
const AdminSupportTicketsPage = lazy(() =>
  import('../pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminSupportTicketsPage }))
);
const AdminReportsPage = lazy(() =>
  import('../pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminProfilePage = lazy(() =>
  import('../pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminProfilePage }))
);
const AdminSettingsPage = lazy(() =>
  import('../pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminSettingsPage }))
);

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner fullPage text="Loading view..." />}>
      <Routes>
        {/* Public Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/restaurants" element={<RestaurantListPage />} />
          <Route path="/restaurants/:id" element={<RestaurantDetailPage />} />
          <Route path="/foods/:id" element={<FoodDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-and-conditions" element={<TermsPage />} />

          {/* Partner & Admin Auth Entry Points */}
          <Route path="/restaurant/login" element={<LoginPage fixedRole={ROLES.RESTAURANT} />} />
          <Route path="/restaurant/register" element={<RestaurantRegisterPage />} />
          <Route path="/delivery/login" element={<LoginPage fixedRole={ROLES.DELIVERY} />} />
          <Route path="/delivery/register" element={<DeliveryRegisterPage />} />
          <Route path="/admin/login" element={<LoginPage fixedRole={ROLES.ADMIN} />} />

          {/* Error Pages */}
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/forbidden" element={<ForbiddenPage />} />
        </Route>

        {/* Customer Panel */}
        <Route element={<ProtectedRoute loginPath="/login" />}>
          <Route element={<RoleBasedRoute allowedRoles={[ROLES.CUSTOMER]} />}>
            <Route path="/customer" element={<CustomerLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<CustomerDashboardPage />} />
              <Route path="home" element={<HomePage />} />
              <Route path="restaurants" element={<RestaurantListPage basePath="/customer/restaurants" />} />
              <Route path="restaurants/:id" element={<RestaurantDetailPage foodDetailBase="/customer/foods" />} />
              <Route path="menu" element={<CustomerMenuPage />} />
              <Route path="foods/:id" element={<FoodDetailPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="payment/:orderId" element={<PaymentPage />} />
              <Route path="order-confirmation/:orderId" element={<OrderConfirmationPage />} />
              <Route path="orders" element={<MyOrdersPage />} />
              <Route path="orders/:orderId" element={<OrderDetailsPage />} />
              <Route path="orders/:orderId/track" element={<LiveOrderTrackingPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="addresses" element={<ManageAddressesPage />} />
              <Route path="reviews" element={<MyReviewsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="favorites" element={<FavoritesPage />} />
            </Route>
          </Route>
        </Route>

        {/* Restaurant Panel */}
        <Route element={<ProtectedRoute loginPath="/restaurant/login" />}>
          <Route element={<RoleBasedRoute allowedRoles={[ROLES.RESTAURANT]} />}>
            <Route path="/restaurant" element={<RestaurantLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<RestaurantDashboardPage />} />
              <Route path="profile" element={<RestaurantProfilePage />} />
              <Route path="foods" element={<ManageFoodItemsPage />} />
              <Route path="foods/add" element={<FoodItemFormPage mode="add" />} />
              <Route path="foods/:id/edit" element={<FoodItemFormPage mode="edit" />} />
              <Route path="categories" element={<FoodCategoriesPage />} />
              <Route path="orders" element={<ManageOrdersPage />} />
              <Route path="orders/:orderId" element={<RestaurantOrderDetailsPage />} />
              <Route path="reports" element={<SalesReportsPage />} />
              <Route path="earnings" element={<RestaurantEarningsPage />} />
              <Route path="reviews" element={<RestaurantReviewsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<RestaurantSettingsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Delivery Partner Panel */}
        <Route element={<ProtectedRoute loginPath="/delivery/login" />}>
          <Route element={<RoleBasedRoute allowedRoles={[ROLES.DELIVERY]} />}>
            <Route path="/delivery" element={<DeliveryLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DeliveryDashboardPage />} />
              <Route path="available" element={<AvailableOrdersPage />} />
              <Route path="assigned" element={<AssignedDeliveriesPage />} />
              <Route path="deliveries/:id" element={<DeliveryDetailsPage />} />
              <Route path="deliveries/:id/pickup" element={<PickupInfoPage />} />
              <Route path="deliveries/:id/customer" element={<CustomerInfoPage />} />
              <Route path="deliveries/:id/map" element={<NavigationMapPage />} />
              <Route path="history" element={<DeliveryHistoryPage />} />
              <Route path="earnings" element={<DeliveryEarningsPage />} />
              <Route path="profile" element={<DeliveryProfilePage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<DeliverySettingsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Admin Panel */}
        <Route element={<ProtectedRoute loginPath="/admin/login" />}>
          <Route element={<RoleBasedRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="customers" element={<ManageCustomersPage />} />
              <Route path="restaurants" element={<ManageRestaurantsPage />} />
              <Route path="restaurants/approvals" element={<ManageRestaurantsPage pendingOnly />} />
              <Route path="delivery-partners" element={<ManageDeliveryPartnersPage />} />
              <Route path="delivery-partners/approvals" element={<ManageDeliveryPartnersPage pendingOnly />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="orders/:orderId" element={<AdminOrderDetailsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="cuisines" element={<AdminCuisinesPage />} />
              <Route path="coupons" element={<AdminCouponsPage />} />
              <Route path="offers" element={<AdminOffersPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
              <Route path="refunds" element={<AdminRefundsPage />} />
              <Route path="settlements/restaurants" element={<AdminSettlementsPage type="restaurants" />} />
              <Route path="settlements/delivery" element={<AdminSettlementsPage type="delivery" />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="support" element={<AdminSupportTicketsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="profile" element={<AdminProfilePage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Fallback 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
