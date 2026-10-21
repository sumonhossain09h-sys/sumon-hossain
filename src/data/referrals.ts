import { ReferralProfile, Referral, RewardRedemption } from "../types";

export const INITIAL_REFERRAL_PROFILES: ReferralProfile[] = [
  {
    id: "user-arif-101",
    userId: "user-arif-101",
    userName: "Arif Hossain",
    userEmail: "arif.hossain@gmail.com",
    referralCode: "SWAPNO-ARIF-78",
    totalReferredCount: 3,
    totalRewardsEarned: 750,
    availableBalance: 500,
    redeemedBalance: 250,
    updatedAt: "2026-09-18T10:30:00.000Z"
  },
  {
    id: "user-nusrat-202",
    userId: "user-nusrat-202",
    userName: "Nusrat Jahan",
    userEmail: "nusrat.jahan@gmail.com",
    referralCode: "SWAPNO-NUSRAT-21",
    totalReferredCount: 2,
    totalRewardsEarned: 500,
    availableBalance: 500,
    redeemedBalance: 0,
    updatedAt: "2026-09-19T14:15:00.000Z"
  },
  {
    id: "user-tanvir-303",
    userId: "user-tanvir-303",
    userName: "Tanvir Ahmed",
    userEmail: "tanvir.ahmed@yahoo.com",
    referralCode: "SWAPNO-TANVIR-94",
    totalReferredCount: 5,
    totalRewardsEarned: 1250,
    availableBalance: 750,
    redeemedBalance: 500,
    updatedAt: "2026-09-20T09:45:00.000Z"
  },
  {
    id: "user-samira-404",
    userId: "user-samira-404",
    userName: "Samira Khan",
    userEmail: "samira.khan@gmail.com",
    referralCode: "SWAPNO-SAMIRA-15",
    totalReferredCount: 1,
    totalRewardsEarned: 250,
    availableBalance: 250,
    redeemedBalance: 0,
    updatedAt: "2026-09-21T11:20:00.000Z"
  }
];

export const INITIAL_REFERRALS: Referral[] = [
  {
    id: "ref-1001",
    referralCode: "SWAPNO-ARIF-78",
    referrerId: "user-arif-101",
    referrerName: "Arif Hossain",
    referredUserName: "Kazi Farhan",
    referredUserEmail: "kazi.farhan@gmail.com",
    orderId: "ORD-SK-8821",
    orderTotal: 2450,
    discountApplied: 367.5,
    rewardEarned: 250,
    status: "completed",
    date: "2026-09-12"
  },
  {
    id: "ref-1002",
    referralCode: "SWAPNO-ARIF-78",
    referrerId: "user-arif-101",
    referrerName: "Arif Hossain",
    referredUserName: "Mahmud Hasan",
    referredUserEmail: "m.hasan@outlook.com",
    orderId: "ORD-SK-8845",
    orderTotal: 1850,
    discountApplied: 277.5,
    rewardEarned: 250,
    status: "completed",
    date: "2026-09-15"
  },
  {
    id: "ref-1003",
    referralCode: "SWAPNO-ARIF-78",
    referrerId: "user-arif-101",
    referrerName: "Arif Hossain",
    referredUserName: "Sadia Rahman",
    referredUserEmail: "sadia.r@gmail.com",
    orderId: "ORD-SK-8890",
    orderTotal: 3200,
    discountApplied: 480,
    rewardEarned: 250,
    status: "completed",
    date: "2026-09-18"
  },
  {
    id: "ref-1004",
    referralCode: "SWAPNO-NUSRAT-21",
    referrerId: "user-nusrat-202",
    referrerName: "Nusrat Jahan",
    referredUserName: "Farzana Akter",
    referredUserEmail: "farzana.a@gmail.com",
    orderId: "ORD-SK-8902",
    orderTotal: 1950,
    discountApplied: 292.5,
    rewardEarned: 250,
    status: "completed",
    date: "2026-09-17"
  },
  {
    id: "ref-1005",
    referralCode: "SWAPNO-NUSRAT-21",
    referrerId: "user-nusrat-202",
    referrerName: "Nusrat Jahan",
    referredUserName: "Rehana Begum",
    referredUserEmail: "rehana.b@yahoo.com",
    orderId: "ORD-SK-8933",
    orderTotal: 2750,
    discountApplied: 412.5,
    rewardEarned: 250,
    status: "completed",
    date: "2026-09-19"
  },
  {
    id: "ref-1006",
    referralCode: "SWAPNO-TANVIR-94",
    referrerId: "user-tanvir-303",
    referrerName: "Tanvir Ahmed",
    referredUserName: "Imtiaz Shovon",
    referredUserEmail: "imtiaz.s@gmail.com",
    orderId: "ORD-SK-8951",
    orderTotal: 4100,
    discountApplied: 615,
    rewardEarned: 250,
    status: "completed",
    date: "2026-09-20"
  }
];

export const INITIAL_REDEMPTIONS: RewardRedemption[] = [
  {
    id: "rdm-501",
    userId: "user-arif-101",
    userEmail: "arif.hossain@gmail.com",
    amount: 250,
    orderId: "ORD-SK-8960",
    couponCode: "REWARD-250-X7A1",
    status: "applied",
    date: "2026-09-19"
  },
  {
    id: "rdm-502",
    userId: "user-tanvir-303",
    userEmail: "tanvir.ahmed@yahoo.com",
    amount: 500,
    orderId: "ORD-SK-8975",
    couponCode: "REWARD-500-B2Y9",
    status: "applied",
    date: "2026-09-20"
  }
];
