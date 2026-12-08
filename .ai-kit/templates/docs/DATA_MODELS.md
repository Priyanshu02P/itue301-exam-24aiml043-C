# Data models · Last verified: YYYY-MM-DD
## <collection> — purpose
| field | type | req | default | notes |
|---|---|---|---|---|
| status | enum | y | | see transitions |
| version | int | y | 0 | optimistic lock |
Indexes: · Relations (embed/ref + why):
Transitions: | from | event | to | who | side effects |
