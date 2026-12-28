import { useSettings } from '../context/SettingsContext';
import useApi from './useApi';

const NO_COINS = [];

const useCoins = () => {
  const { currency } = useSettings();
  const { data, ...status } = useApi(`/api/coins?currency=${currency}`);
  return { coins: data?.coins ?? NO_COINS, ...status };
};

export default useCoins;
