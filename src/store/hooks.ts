import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from './store'

// useSelector e useDispatch che conoscono già i tipi del nostro store
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
