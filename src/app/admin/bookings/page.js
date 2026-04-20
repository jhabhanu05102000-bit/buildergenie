import { Suspense } from "react";

export default function BookingsPage() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Bookings</h1>
      <Suspense fallback={<div>Loading bookings...</div>}>
        {/* Add your bookings content here */}
        <div>Bookings content will go here</div>
      </Suspense>
    </div>
  );
}
