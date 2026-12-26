import React from 'react';

export function reviewRequirements(documents) {
  const active = (documents || []).filter(item => item.status === 'active' && !item.deleted_at);
  const approved = type => active.some(item =>
    item.document_type === type && item.verification_status === 'approved');
  const image = approved('shop_profile_image') || approved('shop_gallery_image');
  const proof = approved('business_license') || approved('identity_proof');
  const rejected = active.filter(item => item.verification_status === 'rejected').length;
  const pending = active.filter(item => item.verification_status === 'pending').length;
  return { image, proof, rejected, pending, canApprove: image && proof && !rejected };
}

export default function ApprovalChecklist({ review }) {
  return (
    <div className="mb-3 rounded-lg bg-gray-50 p-3 text-sm space-y-1">
      <p className="font-semibold">Required for approval</p>
      <p className={review.image ? 'text-green-700' : 'text-amber-800'}>
        Shop image: {review.image ? 'Approved' : 'Needs one approved image'}
      </p>
      <p className={review.proof ? 'text-green-700' : 'text-amber-800'}>
        Shop license or identity proof: {review.proof ? 'Approved' : 'Needs one approved proof'}
      </p>
      {review.rejected > 0 && (
        <p className="text-red-800">Resolve all rejected items before approval.</p>
      )}
      {review.canApprove && review.pending > 0 && (
        <p className="text-amber-800">Extra items await review. Approval will set the shop to Partially Approved.</p>
      )}
    </div>
  );
}
