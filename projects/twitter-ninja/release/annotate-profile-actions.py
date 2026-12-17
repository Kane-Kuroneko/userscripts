from pathlib import Path
from argparse import ArgumentParser

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SHOWCASE = ROOT / "release" / "showcase"


def main(source: Path, drawer: bool = False, gallery: bool = False):
   with Image.open(source) as original:
      expected = (2305, 1859) if gallery else (1297, 1860) if drawer else (1319, 1859)
      if original.size != expected:
         raise ValueError(f"Numbered markers require a {expected[0]} × {expected[1]} screenshot")
      image = Image.new("RGB", original.size, "white")
      rgba = original.convert("RGBA")
      image.paste(rgba, mask=rgba.getchannel("A"))
   width, height = image.size
   header_height = 292
   canvas = Image.new("RGB", (width, height + header_height), "#f5f8fc")
   draw = ImageDraw.Draw(canvas)
   font_cn = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 15)
   font_en = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 18)
   font_cn_title = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 16)
   font_title = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 25)
   font_number = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 15)

   if gallery:
      filename = "02-gallery.jpg"
      features = [
         ("Swipe through photos", "左右拖动切图", "Drag left or right to switch images.", "左右拖动或轻甩，切换图片", (2222, 892)),
         ("Play videos too", "也能播放视频", "Watch with playback and speed controls.", "使用播放控件观看视频并调整速度", (1685, 800)),
         ("Download one or all", "下载当前或全部", "Save the current item or all media.", "下载当前媒体，或一键保存全部媒体", (2287, 16)),
         ("Jump by thumbnail", "点击缩略图跳转", "Select any item from the filmstrip.", "点击底部缩略图，直接切换媒体", (1875, 1780)),
      ]
   elif drawer:
      filename = "01-drawer.jpg"
      features = [
         ("Stay on your timeline", "留在时间线", "Click a post to open it in a side panel.", "点击推文，直接在侧栏查看详情", (212, 51)),
         ("Left or right", "左右任选", "Click the gear to choose a side.", "点击齿轮，选择从左侧或右侧打开", (824, 51)),
         ("Follow the thread", "逐层查看回复", "Open a reply, then return to your spot.", "点开回复，返回时保留阅读位置", (248, 1430)),
      ]
   else:
      filename = "03-profile-actions.jpg"
      features = [
         ("Follow status", "关注状态", "See whether you follow this user", "显示是否关注此用户", (612, 116)),
         ("Profile bio", "用户简介", "Bio appears below their name", "姓名下方展示用户简介", (1066, 196)),
         ("Quick block", "一键拉黑", "Block an account from the timeline", "在时间线一键拉黑账号", (1194, 130)),
      ]
   canvas.paste(image, (0, header_height))
   margin = 36
   gap = 18
   card_count = len(features)
   card_width = (width - margin * 2 - gap * (card_count - 1)) // card_count
   top, bottom = 34, 256
   for index, (title, chinese_title, english, chinese, anchor) in enumerate(features):
      left = margin + index * (card_width + gap)
      right = left + card_width
      draw.rounded_rectangle((left, top, right, bottom), radius=18, fill="white", outline="#dce5f0", width=2)
      draw.rounded_rectangle((left, top + 22, left + 5, bottom - 22), radius=2, fill="#1d9bf0")
      number = index + 1
      badge_left, badge_top = left + 22, top + 26
      draw.ellipse((badge_left, badge_top, badge_left + 30, badge_top + 30), fill="#1d9bf0")
      number_box = draw.textbbox((0, 0), str(number), font=font_number)
      number_width = number_box[2] - number_box[0]
      number_height = number_box[3] - number_box[1]
      draw.text((badge_left + (30 - number_width) / 2, badge_top + (30 - number_height) / 2 - number_box[1]), str(number), font=font_number, fill="white")
      draw.text((left + 64, top + 25), title, font=font_title, fill="#172b4d")
      draw.text((left + 64, top + 61), chinese_title, font=font_cn_title, fill="#64748b")
      draw.text((left + 24, top + 119), english, font=font_en, fill="#334155")
      draw.text((left + 24, top + 157), chinese, font=font_cn, fill="#64748b")

      x, y = anchor
      y += header_height
      radius = 14
      draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill="white", outline="#1d9bf0", width=3)
      draw.text((x - number_width / 2, y - number_height / 2 - number_box[1]), str(number), font=font_number, fill="#172b4d")

   for language in ("zh-CN", "en"):
      output = SHOWCASE / language / filename
      output.parent.mkdir(parents=True, exist_ok=True)
      canvas.save(output, "JPEG", quality=94, optimize=True, progressive=True)
      print(f"{output}: {canvas.size}, {output.stat().st_size} bytes")


if __name__ == "__main__":
   parser = ArgumentParser(description="Annotate a Twitter Ninja screenshot for Greasy Fork.")
   parser.add_argument("source", type=Path)
   parser.add_argument("--drawer", action="store_true", help="Use the side panel screenshot and labels")
   parser.add_argument("--gallery", action="store_true", help="Use the media gallery screenshot and labels")
   args = parser.parse_args()
   if args.drawer and args.gallery:
      parser.error("Choose either --drawer or --gallery")
   main(args.source, args.drawer, args.gallery)
