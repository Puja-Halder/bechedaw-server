
import { SellerApplication } from "../models/index.js";
import { ApplicationStatus } from "../models/sellerApplication.model.js";

interface GetApplicationsOptions {
  status?: ApplicationStatus;
  page?: number;
  limit?: number;
}

const getSellerApplications = async (
  options: GetApplicationsOptions
) => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
  const skip = (page - 1) * limit;

  const filter: { status?: ApplicationStatus } = {};

  if (options.status) {
    filter.status = options.status;
  }

  const [applications, total] = await Promise.all([
    SellerApplication.find(filter)
      .populate("user", "name email phone role sellerStatus")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    SellerApplication.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export default getSellerApplications;
