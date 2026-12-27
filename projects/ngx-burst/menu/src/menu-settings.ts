export enum NgxbMenuPosition {
  top             = 1 << 0,
  bottom          = 1 << 1,
  start           = 1 << 2,
  center          = 1 << 3,
  end             = 1 << 4,

  topStart        = top | start,
  topCenter       = top | center,
  topEnd          = top | end,
  bottomStart     = bottom | start,
  bottomCenter    = bottom | center,
  bottomEnd       = bottom | end
}

export enum NgxbMenuWidth {
  auto            = 'auto',
  padded          = 'padded',
  matchParent     = 'match'
}
