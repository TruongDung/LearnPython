// Music Player — LFU selection with a no-repeat round reset.

const DESIGN = { key: "design", vi: "Thiết kế hệ thống", en: "Design" };
const HASHMAP = { key: "hashmap", vi: "Hash Map", en: "Hash Map" };
const HEAP = { key: "heap", vi: "Heap / Priority Queue", en: "Heap / Priority Queue" };
const GREEDY = { key: "greedy", vi: "Tham lam", en: "Greedy" };
const STRING = { key: "string", vi: "Chuỗi", en: "String" };
const SORTING = { key: "sorting", vi: "Sắp xếp", en: "Sorting" };

function buildSteps9002(input, params) {
  const songs = [...new Set(String(input || "").split(",").map((song) => song.trim()).filter(Boolean))].slice(0, 8);
  if (!songs.length) throw new Error("Cần ít nhất một bài hát.");

  const requestedPlays = Number(params && params.plays);
  const playCount = Number.isInteger(requestedPlays) ? Math.max(1, Math.min(requestedPlays, 32)) : 8;
  const order = new Map(songs.map((song, index) => [song, index]));
  const frequency = new Map(songs.map((song) => [song, 0]));
  const playedThisRound = new Set();
  const history = [];
  const steps = [];
  let round = 1;

  function snapshot(options = {}) {
    const candidates = options.candidates || [];
    steps.push({
      title: options.title,
      arr: [], highlight: [], mark: [], final: Boolean(options.final),
      codeLines: options.codeLines || [],
      vars: [
        { name: "round", value: round },
        { name: "played_this_round", value: `{${[...playedThisRound].join(", ")}}` },
        { name: "freq", value: `{${songs.map((song) => `${song}:${frequency.get(song)}`).join(", ")}}` },
        ...(options.vars || []),
      ],
      note: options.note,
      musicPlayerView: {
        songs: songs.map((song) => ({ song, frequency: frequency.get(song), playedThisRound: playedThisRound.has(song), candidate: candidates.includes(song) })),
        round,
        requestedPlays: playCount,
        completedPlays: history.length,
        history: [...history],
        candidates,
        selectedSong: options.selectedSong || null,
        minFrequency: options.minFrequency ?? null,
        didReset: Boolean(options.didReset),
        phase: options.phase || "ready",
      },
    });
  }

  snapshot({
    title: { vi: "Khởi tạo MusicPlayer", en: "Initialize MusicPlayer" },
    codeLines: [2, 3, 4, 5, 6], phase: "initialize",
    note: { vi: `Có ${songs.length} bài. freq lưu tổng lượt phát; played_this_round chặn phát lại trước khi hết một vòng.`, en: `${songs.length} songs. freq stores total plays; played_this_round prevents a repeat before the round ends.` },
  });

  for (let request = 1; request <= playCount; request++) {
    snapshot({ title: { vi: `Yêu cầu play() #${request}`, en: `play() request #${request}` }, codeLines: [8], phase: "request", note: { vi: "Bắt đầu chọn bài cho yêu cầu mới.", en: "Start selecting a song for the new request." } });

    if (playedThisRound.size === songs.length) {
      snapshot({
        title: { vi: `Đã phát đủ ${songs.length}/${songs.length} bài → reset vòng`, en: `All ${songs.length}/${songs.length} songs played → reset the round` },
        codeLines: [9], phase: "reset-check", didReset: true,
        note: { vi: "Mọi bài đã xuất hiện đúng một lần trong vòng này, nên xóa tập chặn để mở vòng mới. Tổng freq không bị xóa.", en: "Every song appeared once this round, so clear the no-repeat set for a new round. Total freq is preserved." },
      });
      playedThisRound.clear();
      round += 1;
      snapshot({ title: { vi: `played_this_round.clear() → vòng ${round}`, en: `played_this_round.clear() → round ${round}` }, codeLines: [10], phase: "reset", didReset: true, note: { vi: "Vòng mới bắt đầu: mọi bài lại đủ điều kiện để được chọn.", en: "A new round begins: every song is eligible again." } });
    }

    const candidates = songs.filter((song) => !playedThisRound.has(song));
    snapshot({ title: { vi: `Lọc ${candidates.length} bài chưa phát trong vòng`, en: `Filter ${candidates.length} songs not yet played this round` }, codeLines: [11], phase: "candidates", candidates, note: { vi: `Candidates = [${candidates.join(", ")}]. Những bài đã phát trong vòng bị loại.`, en: `Candidates = [${candidates.join(", ")}]. Songs already played this round are excluded.` } });

    const minFrequency = Math.min(...candidates.map((song) => frequency.get(song)));
    const tied = candidates.filter((song) => frequency.get(song) === minFrequency);
    snapshot({ title: { vi: `LFU: tần suất nhỏ nhất là ${minFrequency}`, en: `LFU: smallest frequency is ${minFrequency}` }, codeLines: [12], phase: "select", candidates: tied, minFrequency, note: { vi: `Ưu tiên bài ít được phát nhất. Hòa giữa [${tied.join(", ")}] sẽ theo thứ tự input.`, en: `Prefer the least-frequently played song. Ties among [${tied.join(", ")}] use input order.` } });

    const song = tied.sort((a, b) => order.get(a) - order.get(b))[0];
    snapshot({ title: { vi: `Chọn “${song}”`, en: `Choose “${song}”` }, codeLines: [12], phase: "selected", candidates: tied, selectedSong: song, minFrequency, note: { vi: `“${song}” là bài LFU hợp lệ đầu tiên theo thứ tự input.`, en: `“${song}” is the first eligible LFU song in input order.` } });

    frequency.set(song, frequency.get(song) + 1);
    snapshot({ title: { vi: `freq[“${song}”] += 1`, en: `freq[“${song}”] += 1` }, codeLines: [13], phase: "frequency", candidates: tied, selectedSong: song, minFrequency, note: { vi: `Tổng số lượt phát của “${song}” tăng thành ${frequency.get(song)}.`, en: `The total play count of “${song}” becomes ${frequency.get(song)}.` } });

    playedThisRound.add(song);
    history.push(song);
    snapshot({ title: { vi: `Đánh dấu “${song}” đã phát trong vòng`, en: `Mark “${song}” as played this round` }, codeLines: [14, 15], phase: "commit", candidates: tied, selectedSong: song, minFrequency, note: { vi: `Thêm vào played_this_round và return “${song}”.`, en: `Add it to played_this_round and return “${song}”.` } });
  }

  snapshot({ title: { vi: "Hoàn tất mô phỏng", en: "Simulation complete" }, codeLines: [15], phase: "done", final: true, note: { vi: `Chuỗi phát: ${history.join(" → ")}.`, en: `Play sequence: ${history.join(" → ")}.` } });
  return { original: songs, answer: history, steps };
}

function buildSteps804(input) {
  const words = String(input || "").split(",").map((word) => word.trim().toLowerCase()).filter(Boolean);
  if (!words.length || words.some((word) => !/^[a-z]+$/.test(word))) throw new Error("Nhập các từ thường a-z, cách nhau bằng dấu phẩy.");
  const morse = [".-", "-...", "-.-.", "-..", ".", "..-.", "--.", "....", "..", ".---", "-.-", ".-..", "--", "-.", "---", ".--.", "--.-", ".-.", "...", "-", "..-", "...-", ".--", "-..-", "-.--", "--.."];
  const encodings = new Set();
  const steps = [];
  const snap = (title, line, index = -1, code = "", final = false, note = "") => steps.push({
    title, arr: words, highlight: index < 0 ? [] : [index], mark: [], final, codeLines: [line],
    vars: [{ name: "seen", value: `{${[...encodings].join(", ")}}` }, { name: "current code", value: code || "—" }], note,
  });
  snap({ vi: "Khởi tạo bảng Morse và set", en: "Initialize the Morse table and set" }, 3, -1, "", false, { vi: "Set chỉ giữ encoding khác nhau.", en: "A set keeps only distinct encodings." });
  words.forEach((word, index) => {
    snap({ vi: `Đọc word = “${word}”`, en: `Read word = “${word}”` }, 5, index, "", false, { vi: "Mã hóa từng ký tự của từ hiện tại.", en: "Encode every character in the current word." });
    const code = [...word].map((ch) => morse[ch.charCodeAt(0) - 97]).join("");
    snap({ vi: `“${word}” → ${code}`, en: `“${word}” → ${code}` }, 6, index, code, false, { vi: "Nối các mã Morse của từng chữ cái.", en: "Concatenate each letter's Morse code." });
    const existed = encodings.has(code);
    encodings.add(code);
    snap({ vi: existed ? "Encoding đã có trong set" : "Thêm encoding mới vào set", en: existed ? "Encoding already exists in the set" : "Add a new encoding to the set" }, 7, index, code, false, { vi: existed ? "Không tăng số lượng vì set tự loại trùng." : "Đây là một encoding chưa từng gặp.", en: existed ? "The count does not grow because a set deduplicates." : "This encoding has not been seen before." });
  });
  snap({ vi: `Có ${encodings.size} encoding khác nhau`, en: `${encodings.size} distinct encodings` }, 8, -1, "", true, { vi: "Kích thước set là đáp án.", en: "The set size is the answer." });
  return { original: words, answer: encodings.size, steps };
}

module.exports = {
  9002: {
    id: 9002, difficulty: "hard", category: DESIGN, tags: [HASHMAP],
    title: { vi: "Music Player: LFU + Reset", en: "Music Player: LFU + Reset" },
    titleVi: { vi: "Trình phát nhạc: LFU và reset theo vòng", en: "Music player: LFU with round reset" },
    statement: {
      vi: "Thiết kế music player chọn bài CÓ tổng lượt phát thấp nhất (LFU). Một bài không được lặp lại trong cùng vòng; khi mọi bài đã được phát một lần, reset tập chặn và bắt đầu vòng mới. Nếu hòa LFU, chọn bài xuất hiện sớm hơn trong input.",
      en: "Design a music player that selects the song with the lowest total play count (LFU). A song cannot repeat within one round; once every song has played once, reset the blocking set and start a new round. LFU ties use input order.",
    },
    defaultInput: "Blinding Lights,Levitating,As It Was,Flowers", inputKind: "string",
    inputLabel: { vi: "songs (tên cách nhau bằng dấu phẩy; tối đa 8)", en: "songs (comma-separated names; up to 8)" },
    extraParams: [{ key: "plays", label: { vi: "số lần gọi play()", en: "number of play() calls" }, default: 10, min: 1, max: 32 }],
    approach: [
      { vi: "freq[song] lưu tổng số lượt phát, còn played_this_round chỉ quản lý luật không lặp trong vòng hiện tại.", en: "freq[song] stores total plays, while played_this_round only enforces the no-repeat rule in the current round." },
      { vi: "Nếu tập played_this_round đủ mọi bài, clear nó trước khi chọn; không reset freq để LFU vẫn có lịch sử toàn cục.", en: "If played_this_round contains every song, clear it before choosing; do not reset freq, so LFU retains global history." },
      { vi: "Lọc các bài chưa phát trong vòng, chọn freq nhỏ nhất; thứ tự input phá hòa để kết quả xác định.", en: "Filter songs not played this round, choose the smallest freq; input order breaks ties deterministically." },
    ],
    complexity: { time: "O(n) / play()", space: "O(n)", note: { vi: "Mỗi play quét tối đa n bài để lọc và tìm LFU. Hash map và set đều chứa tối đa n bài.", en: "Each play scans at most n songs to filter and find the LFU choice. The hash map and set hold at most n songs." } },
    code: [
      "class MusicPlayer:", "    def __init__(self, songs):", "        self.songs = songs", "        self.played_this_round = set()", "        self.freq = {song: 0 for song in songs}", "        self.order = {song: i for i, song in enumerate(songs)}", "",
      "    def play(self):", "        if len(self.played_this_round) == len(self.songs):", "            self.played_this_round.clear()", "",
      "        candidates = [s for s in self.songs if s not in self.played_this_round]", "        song = min(candidates, key=lambda s: (self.freq[s], self.order[s]))", "        self.freq[song] += 1", "        self.played_this_round.add(song)", "        return song",
    ],
    builder: buildSteps9002,
  },
  804: {
    id: 804, difficulty: "easy", slug: "unique-morse-code-words", category: HASHMAP, tags: [STRING],
    title: { vi: "Unique Morse Code Words", en: "Unique Morse Code Words" },
    titleVi: { vi: "Đếm mã Morse khác nhau", en: "Count distinct Morse encodings" },
    statement: { vi: "Mỗi từ thường được mã hóa bằng bảng Morse chuẩn. Trả về số encoding khác nhau của danh sách từ.", en: "Encode each lowercase word using the standard Morse table. Return the number of distinct encodings." },
    defaultInput: "gin,zen,gig,msg", inputKind: "string", inputLabel: { vi: "words (phẩy ngăn)", en: "words (comma separated)" }, extraParams: [],
    approach: [
      { vi: "Ánh xạ mỗi ký tự a-z sang chuỗi Morse tương ứng.", en: "Map each a-z character to its Morse string." },
      { vi: "Nối mã của các ký tự trong từng từ.", en: "Concatenate the codes of a word's characters." },
      { vi: "Đưa encoding vào hash set; size của set là số encoding duy nhất.", en: "Insert each encoding into a hash set; its size is the number of unique encodings." },
    ],
    complexity: { time: "O(total characters)", space: "O(total characters)", note: { vi: "Mỗi ký tự được mã hóa đúng một lần; set lưu các encoding khác nhau.", en: "Every character is encoded once; the set stores the distinct encodings." } },
    code: ["class Solution:", "    def uniqueMorseRepresentations(self, words):", "        morse = ['.-','-...','-.-.','-..','.','..-.','--.','....','..','.---','-.-','.-..','--','-.','---','.--.','--.-','.-.','...','-','..-','...-','.--','-..-','-.--','--..']", "        seen = set()", "        for word in words:", "            code = ''.join(morse[ord(ch) - ord('a')] for ch in word)", "            seen.add(code)", "        return len(seen)"],
    builder: buildSteps804,
  },
  9003: {
    id: 9003, difficulty: "medium", category: HEAP, tags: [GREEDY],
    title: { vi: "Virtual Machine Rental Revenue", en: "Virtual Machine Rental Revenue" },
    titleVi: { vi: "Doanh thu cho thuê máy ảo", en: "Virtual machine rental revenue" },
    defaultInput: [2, 2], inputKind: "nonneg", inputLabel: { vi: "vmStock", en: "vmStock" }, extraParams: [{ key: "customers", label: { vi: "m (số khách)", en: "m (customers)" }, default: 3, min: 0, max: 30 }],
  },
  9004: {
    id: 9004, difficulty: "medium", category: GREEDY, tags: [SORTING],
    title: { vi: "Second Largest Number from Digits", en: "Second Largest Number from Digits" },
    titleVi: { vi: "Số lớn nhì tạo từ các chữ số", en: "Second-largest number composable from digits" },
    defaultInput: [7, 9, 6, 3], inputKind: "nonneg", inputLabel: { vi: "digits (0..9)", en: "digits (0..9)" }, extraParams: [],
  },
};

require('./greedy-steps').attachInterview(module.exports);
