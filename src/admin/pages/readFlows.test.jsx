import { render, screen, fireEvent } from '@testing-library/react';
import BookingsPage from './BookingsPage';
import PendingApprovalsPage from './PendingApprovalsPage';
import apiService from '../services/api.service';

afterEach(() => jest.restoreAllMocks());

test('booking list displays rejected state and totals across filtered pages', async () => {
  const booking = { booking_id: 10, booking_status: 'rejected', payment_status: 'pending', booking_date: '2026-12-25', total_amount: 200, customer_name: 'Test Customer', shop_name: 'Test Salon' };
  jest.spyOn(apiService, 'getAllBookings').mockResolvedValue({ data: {
    bookings: [booking], pagination: { total: 99, page: 1, limit: 10, totalPages: 10 },
    summary: { confirmed: 30, completed: 40, cancelled: 15 }
  } });
  render(<BookingsPage />);
  expect(await screen.findByText('99')).toBeInTheDocument();
  expect(screen.getByText('30')).toBeInTheDocument();
  expect(screen.getByText('40')).toBeInTheDocument();
  expect(screen.getByText('15')).toBeInTheDocument();
  expect(screen.getAllByText('Rejected').length).toBeGreaterThan(1);
});

test('pending approvals loads the pending status with a flat filter', async () => {
  const query = jest.spyOn(apiService, 'getAllPages').mockResolvedValue([]);
  render(<PendingApprovalsPage />);
  expect(await screen.findByText('All Caught Up!')).toBeInTheDocument();
  expect(query).toHaveBeenCalledWith('/admin/vendors', 'vendors', { status: 'pending' });
});

test.each([
  [[], false],
  [['shop_gallery_image'], false],
  [['business_license'], false],
  [['shop_profile_image', 'identity_proof'], true],
  [['shop_gallery_image', 'business_license'], true],
])('pending approval requires both an approved image and proof (%j)', async (types, canApprove) => {
  const vendor = { user_id: 20, shop_name: 'Salon', created_at: '2026-12-25' };
  const documents = types.map(document_type => ({ document_type, status: 'active', verification_status: 'approved' }));
  jest.spyOn(apiService, 'getAllPages').mockResolvedValue([vendor]);
  jest.spyOn(apiService, 'get').mockResolvedValue({ data: { ...vendor, documents } });
  render(<PendingApprovalsPage />);
  fireEvent.click(await screen.findByText('Approve'));
  await screen.findByText('Required for approval');
  const button = screen.getByRole('button', { name: 'Confirm Approval' });
  if (canApprove) expect(button).toBeEnabled();
  else expect(button).toBeDisabled();
});
